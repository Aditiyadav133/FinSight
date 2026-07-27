package com.finsight.recurring;

import com.finsight.account.Account;
import com.finsight.account.AccountRepository;
import com.finsight.audit.AuditService;
import com.finsight.category.Category;
import com.finsight.category.CategoryRepository;
import com.finsight.common.dto.ApiModels.RecurringRequest;
import com.finsight.common.dto.ApiModels.RecurringResponse;
import com.finsight.common.mapper.DtoMapper;
import com.finsight.exception.ApiException;
import com.finsight.security.CurrentUserService;
import com.finsight.transaction.FinancialTransaction;
import com.finsight.transaction.TransactionService;
import com.finsight.user.AppUser;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RecurringService {
    private final RecurringTransactionRepository repository;
    private final RecurringExecutionRepository executionRepository;
    private final AccountRepository accountRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionService transactionService;
    private final CurrentUserService currentUserService;
    private final AuditService auditService;

    @Transactional
    public RecurringResponse create(RecurringRequest request) {
        AppUser user = currentUserService.get();
        validateDates(request);
        RecurringTransaction recurring = new RecurringTransaction();
        applyRequest(recurring, request, user.getId());
        recurring.setUser(user);
        recurring.setNextExecutionDate(request.startDate());
        recurring.setActive(true);
        repository.save(recurring);
        auditService.record(user, "RECURRING_CREATED", "RecurringTransaction", recurring.getId(), recurring.getDescription());
        return DtoMapper.recurring(recurring);
    }

    @Transactional(readOnly = true)
    public List<RecurringResponse> list() {
        return repository.findAllByUserIdOrderByCreatedAtDesc(currentUserService.id())
            .stream().map(DtoMapper::recurring).toList();
    }

    @Transactional
    public RecurringResponse update(Long id, RecurringRequest request) {
        validateDates(request);
        RecurringTransaction recurring = owned(id);
        LocalDate previousStart = recurring.getStartDate();
        applyRequest(recurring, request, currentUserService.id());
        if (!previousStart.equals(request.startDate())
            && request.startDate().isAfter(LocalDate.now())) {
            recurring.setNextExecutionDate(request.startDate());
        }
        repository.save(recurring);
        auditService.record(recurring.getUser(), "RECURRING_UPDATED", "RecurringTransaction", id, recurring.getDescription());
        return DtoMapper.recurring(recurring);
    }

    @Transactional
    public RecurringResponse toggle(Long id) {
        RecurringTransaction recurring = owned(id);
        recurring.setActive(!recurring.isActive());
        repository.save(recurring);
        auditService.record(
            recurring.getUser(),
            recurring.isActive() ? "RECURRING_RESUMED" : "RECURRING_PAUSED",
            "RecurringTransaction",
            id,
            recurring.getDescription()
        );
        return DtoMapper.recurring(recurring);
    }

    @Transactional
    public void delete(Long id) {
        RecurringTransaction recurring = owned(id);
        recurring.setActive(false);
        repository.save(recurring);
        auditService.record(recurring.getUser(), "RECURRING_DEACTIVATED", "RecurringTransaction", id, recurring.getDescription());
    }

    @Scheduled(cron = "0 15 1 * * *", zone = "UTC")
    @Transactional
    public void processDueAutomatically() {
        processDue(LocalDate.now());
    }

    @Transactional
    public int processDue(LocalDate throughDate) {
        List<RecurringTransaction> due =
            repository.findAllByActiveTrueAndNextExecutionDateLessThanEqual(throughDate);
        int processed = 0;
        for (RecurringTransaction recurring : due) {
            LocalDate occurrence = recurring.getNextExecutionDate();
            while (!occurrence.isAfter(throughDate)
                && (recurring.getEndDate() == null || !occurrence.isAfter(recurring.getEndDate()))) {
                if (!executionRepository.existsByRecurringTransactionIdAndScheduledDate(
                    recurring.getId(), occurrence
                )) {
                    FinancialTransaction transaction =
                        transactionService.createForRecurring(recurring, occurrence);
                    RecurringExecution execution = new RecurringExecution();
                    execution.setRecurringTransaction(recurring);
                    execution.setScheduledDate(occurrence);
                    execution.setTransaction(transaction);
                    executionRepository.save(execution);
                    processed++;
                }
                occurrence = next(occurrence, recurring);
            }
            recurring.setNextExecutionDate(occurrence);
            if (recurring.getEndDate() != null && occurrence.isAfter(recurring.getEndDate())) {
                recurring.setActive(false);
            }
            repository.save(recurring);
        }
        return processed;
    }

    private void applyRequest(RecurringTransaction recurring, RecurringRequest request, Long userId) {
        Account account = accountRepository.findByIdAndUserId(request.accountId(), userId)
            .filter(Account::isActive)
            .orElseThrow(() -> ApiException.notFound("Active account not found"));
        Category category = categoryRepository.findById(request.categoryId())
            .orElseThrow(() -> ApiException.notFound("Category not found"));
        boolean permitted = category.isSystemCategory()
            || (category.getUser() != null && category.getUser().getId().equals(userId));
        if (!permitted || !category.isActive() || category.getType() != request.type()) {
            throw ApiException.badRequest("Recurring transaction requires a matching active category");
        }
        recurring.setType(request.type());
        recurring.setAmount(request.amount());
        recurring.setDescription(request.description().trim());
        recurring.setAccount(account);
        recurring.setCategory(category);
        recurring.setFrequency(request.frequency());
        recurring.setStartDate(request.startDate());
        recurring.setEndDate(request.endDate());
    }

    private void validateDates(RecurringRequest request) {
        if (request.endDate() != null && request.endDate().isBefore(request.startDate())) {
            throw ApiException.badRequest("End date cannot be before start date");
        }
    }

    private LocalDate next(LocalDate date, RecurringTransaction recurring) {
        return switch (recurring.getFrequency()) {
            case DAILY -> date.plusDays(1);
            case WEEKLY -> date.plusWeeks(1);
            case MONTHLY -> date.plusMonths(1);
            case YEARLY -> date.plusYears(1);
        };
    }

    private RecurringTransaction owned(Long id) {
        return repository.findByIdAndUserId(id, currentUserService.id())
            .orElseThrow(() -> ApiException.notFound("Recurring transaction not found"));
    }
}
