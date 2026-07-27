package com.finsight.transaction;

import com.finsight.account.Account;
import com.finsight.account.AccountRepository;
import com.finsight.audit.AuditService;
import com.finsight.category.Category;
import com.finsight.category.CategoryRepository;
import com.finsight.common.domain.DomainEnums.MoneyFlow;
import com.finsight.common.dto.ApiModels.PageResponse;
import com.finsight.common.dto.ApiModels.TransactionRequest;
import com.finsight.common.dto.ApiModels.TransactionResponse;
import com.finsight.common.mapper.DtoMapper;
import com.finsight.exception.ApiException;
import com.finsight.recurring.RecurringTransaction;
import com.finsight.security.CurrentUserService;
import com.finsight.user.AppUser;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionService {
    private final TransactionRepository repository;
    private final AccountRepository accountRepository;
    private final CategoryRepository categoryRepository;
    private final CurrentUserService currentUserService;
    private final AuditService auditService;

    @Transactional
    public TransactionResponse create(TransactionRequest request) {
        return DtoMapper.transaction(createEntity(request, currentUserService.get(), null));
    }

    @Transactional
    public FinancialTransaction createForRecurring(RecurringTransaction recurring, LocalDate scheduledDate) {
        TransactionRequest request = new TransactionRequest(
            recurring.getType(),
            recurring.getAmount(),
            scheduledDate,
            recurring.getDescription(),
            "Recurring",
            "Generated from recurring transaction #" + recurring.getId(),
            recurring.getAccount().getId(),
            recurring.getCategory().getId()
        );
        return createEntity(request, recurring.getUser(), recurring);
    }

    @Transactional(readOnly = true)
    public PageResponse<TransactionResponse> list(
        int page,
        int size,
        String sort,
        String direction,
        LocalDate from,
        LocalDate to,
        MoneyFlow type,
        Long accountId,
        Long categoryId,
        BigDecimal minAmount,
        BigDecimal maxAmount,
        String keyword
    ) {
        String sortField = switch (sort == null ? "transactionDate" : sort) {
            case "amount" -> "amount";
            case "createdAt" -> "createdAt";
            default -> "transactionDate";
        };
        Sort.Direction sortDirection = "asc".equalsIgnoreCase(direction)
            ? Sort.Direction.ASC
            : Sort.Direction.DESC;
        Page<FinancialTransaction> result = repository.findAll(
            TransactionSpecifications.filter(
                currentUserService.id(),
                from,
                to,
                type,
                accountId,
                categoryId,
                minAmount,
                maxAmount,
                keyword
            ),
            PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(sortDirection, sortField))
        );
        List<TransactionResponse> content = result.getContent().stream()
            .map(DtoMapper::transaction)
            .toList();
        return new PageResponse<>(
            content,
            result.getNumber(),
            result.getSize(),
            result.getTotalElements(),
            result.getTotalPages(),
            result.isFirst(),
            result.isLast()
        );
    }

    @Transactional(readOnly = true)
    public TransactionResponse get(Long id) {
        return DtoMapper.transaction(owned(id));
    }

    @Transactional
    public TransactionResponse update(Long id, TransactionRequest request) {
        FinancialTransaction transaction = lockedTransaction(id);
        Long userId = transaction.getUser().getId();
        Long previousAccountId = transaction.getAccount().getId();
        Account previousAccount;
        Account nextAccount;
        if (previousAccountId.equals(request.accountId())) {
            previousAccount = lockedAccount(previousAccountId, userId);
            nextAccount = previousAccount;
        } else if (previousAccountId.compareTo(request.accountId()) < 0) {
            previousAccount = lockedAccount(previousAccountId, userId);
            nextAccount = lockedAccount(request.accountId(), userId);
        } else {
            nextAccount = lockedAccount(request.accountId(), userId);
            previousAccount = lockedAccount(previousAccountId, userId);
        }
        requireActive(nextAccount);
        reverse(previousAccount, transaction.getType(), transaction.getAmount());

        Category category = availableCategory(request.categoryId(), userId);
        validateCategory(category, request.type());
        apply(nextAccount, request.type(), request.amount());

        transaction.setType(request.type());
        transaction.setAmount(request.amount());
        transaction.setTransactionDate(request.transactionDate());
        transaction.setDescription(request.description().trim());
        transaction.setMerchant(trimToNull(request.merchant()));
        transaction.setNotes(trimToNull(request.notes()));
        transaction.setAccount(nextAccount);
        transaction.setCategory(category);

        accountRepository.save(previousAccount);
        if (!previousAccount.getId().equals(nextAccount.getId())) {
            accountRepository.save(nextAccount);
        }
        repository.save(transaction);
        auditService.record(
            transaction.getUser(),
            "TRANSACTION_UPDATED",
            "Transaction",
            id,
            transaction.getDescription()
        );
        return DtoMapper.transaction(transaction);
    }

    @Transactional
    public void delete(Long id) {
        FinancialTransaction transaction = lockedTransaction(id);
        Account account = lockedAccount(
            transaction.getAccount().getId(),
            transaction.getUser().getId()
        );
        reverse(account, transaction.getType(), transaction.getAmount());
        accountRepository.save(account);
        repository.delete(transaction);
        auditService.record(
            transaction.getUser(),
            "TRANSACTION_DELETED",
            "Transaction",
            id,
            transaction.getDescription()
        );
    }

    @Transactional(readOnly = true)
    public byte[] exportCsv(
        LocalDate from,
        LocalDate to,
        MoneyFlow type,
        Long accountId,
        Long categoryId,
        BigDecimal minAmount,
        BigDecimal maxAmount,
        String keyword
    ) {
        List<FinancialTransaction> transactions = repository.findAll(
            TransactionSpecifications.filter(
                currentUserService.id(),
                from,
                to,
                type,
                accountId,
                categoryId,
                minAmount,
                maxAmount,
                keyword
            ),
            Sort.by(Sort.Direction.DESC, "transactionDate")
        );
        StringBuilder csv = new StringBuilder(
            "Date,Type,Description,Merchant,Category,Account,Amount,Notes\n"
        );
        transactions.forEach(transaction -> csv
            .append(transaction.getTransactionDate()).append(',')
            .append(transaction.getType()).append(',')
            .append(csv(transaction.getDescription())).append(',')
            .append(csv(transaction.getMerchant())).append(',')
            .append(csv(transaction.getCategory().getName())).append(',')
            .append(csv(transaction.getAccount().getName())).append(',')
            .append(transaction.getAmount()).append(',')
            .append(csv(transaction.getNotes())).append('\n')
        );
        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    private FinancialTransaction createEntity(
        TransactionRequest request,
        AppUser user,
        RecurringTransaction recurring
    ) {
        Account account = lockedAccount(request.accountId(), user.getId());
        requireActive(account);
        Category category = availableCategory(request.categoryId(), user.getId());
        validateCategory(category, request.type());
        apply(account, request.type(), request.amount());

        FinancialTransaction transaction = new FinancialTransaction();
        transaction.setType(request.type());
        transaction.setAmount(request.amount());
        transaction.setTransactionDate(request.transactionDate());
        transaction.setDescription(request.description().trim());
        transaction.setMerchant(trimToNull(request.merchant()));
        transaction.setNotes(trimToNull(request.notes()));
        transaction.setAccount(account);
        transaction.setCategory(category);
        transaction.setUser(user);
        transaction.setRecurringTransaction(recurring);

        accountRepository.save(account);
        repository.save(transaction);
        auditService.record(user, "TRANSACTION_CREATED", "Transaction", transaction.getId(), transaction.getDescription());
        return transaction;
    }

    private void apply(Account account, MoneyFlow type, BigDecimal amount) {
        if (type == MoneyFlow.INCOME) {
            account.setCurrentBalance(account.getCurrentBalance().add(amount));
            return;
        }
        if (account.getCurrentBalance().compareTo(amount) < 0) {
            throw ApiException.badRequest("Insufficient account balance");
        }
        account.setCurrentBalance(account.getCurrentBalance().subtract(amount));
    }

    private void reverse(Account account, MoneyFlow type, BigDecimal amount) {
        if (type == MoneyFlow.INCOME) {
            if (account.getCurrentBalance().compareTo(amount) < 0) {
                throw ApiException.badRequest(
                    "This income cannot be changed because part of it has already been spent"
                );
            }
            account.setCurrentBalance(account.getCurrentBalance().subtract(amount));
            return;
        }
        account.setCurrentBalance(account.getCurrentBalance().add(amount));
    }

    private Account lockedAccount(Long id, Long userId) {
        return accountRepository.findByIdAndUserIdForUpdate(id, userId)
            .orElseThrow(() -> ApiException.notFound("Account not found"));
    }

    private void requireActive(Account account) {
        if (!account.isActive()) {
            throw ApiException.badRequest("Account is inactive");
        }
    }

    private Category availableCategory(Long id, Long userId) {
        Category category = categoryRepository.findById(id)
            .orElseThrow(() -> ApiException.notFound("Category not found"));
        boolean permitted = category.isSystemCategory()
            || (category.getUser() != null && category.getUser().getId().equals(userId));
        if (!permitted || !category.isActive()) {
            throw ApiException.forbidden("Category is not available");
        }
        return category;
    }

    private void validateCategory(Category category, MoneyFlow type) {
        if (category.getType() != type) {
            throw ApiException.badRequest("Transaction and category types must match");
        }
    }

    private FinancialTransaction owned(Long id) {
        return repository.findByIdAndUserId(id, currentUserService.id())
            .orElseThrow(() -> ApiException.notFound("Transaction not found"));
    }

    private FinancialTransaction lockedTransaction(Long id) {
        return repository.findByIdAndUserIdForUpdate(id, currentUserService.id())
            .orElseThrow(() -> ApiException.notFound("Transaction not found"));
    }

    private String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private String csv(String value) {
        if (value == null) {
            return "";
        }
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }
}
