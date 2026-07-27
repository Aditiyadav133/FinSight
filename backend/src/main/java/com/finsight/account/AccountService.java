package com.finsight.account;

import com.finsight.audit.AuditService;
import com.finsight.common.dto.ApiModels.AccountRequest;
import com.finsight.common.dto.ApiModels.AccountResponse;
import com.finsight.common.dto.ApiModels.AccountSummary;
import com.finsight.common.dto.ApiModels.AccountUpdateRequest;
import com.finsight.common.mapper.DtoMapper;
import com.finsight.exception.ApiException;
import com.finsight.security.CurrentUserService;
import com.finsight.user.AppUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AccountService {
    private final AccountRepository repository;
    private final CurrentUserService currentUserService;
    private final AuditService auditService;

    @Transactional
    public AccountResponse create(AccountRequest request) {
        AppUser user = currentUserService.get();
        Account account = new Account();
        account.setName(request.name().trim());
        account.setType(request.type());
        account.setOpeningBalance(request.openingBalance());
        account.setCurrentBalance(request.openingBalance());
        account.setCurrency(request.currency());
        account.setActive(true);
        account.setUser(user);
        repository.save(account);
        auditService.record(user, "ACCOUNT_CREATED", "Account", account.getId(), account.getName());
        return DtoMapper.account(account);
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> list() {
        return repository.findAllByUserIdOrderByCreatedAtDesc(currentUserService.id())
            .stream().map(DtoMapper::account).toList();
    }

    @Transactional(readOnly = true)
    public AccountResponse get(Long id) {
        return DtoMapper.account(owned(id));
    }

    @Transactional
    public AccountResponse update(Long id, AccountUpdateRequest request) {
        Account account = locked(id);
        account.setName(request.name().trim());
        account.setType(request.type());
        account.setCurrency(request.currency());
        repository.save(account);
        auditService.record(account.getUser(), "ACCOUNT_UPDATED", "Account", id, account.getName());
        return DtoMapper.account(account);
    }

    @Transactional
    public void deactivate(Long id) {
        Account account = locked(id);
        account.setActive(false);
        repository.save(account);
        auditService.record(account.getUser(), "ACCOUNT_DEACTIVATED", "Account", id, account.getName());
    }

    @Transactional(readOnly = true)
    public AccountSummary summary() {
        List<Account> accounts = repository.findAllByUserIdOrderByCreatedAtDesc(currentUserService.id());
        int activeCount = (int) accounts.stream().filter(Account::isActive).count();
        String currency = currentUserService.get().getPreferredCurrency();
        return new AccountSummary(repository.sumActiveBalances(currentUserService.id()), activeCount, currency);
    }

    public Account owned(Long id) {
        return repository.findByIdAndUserId(id, currentUserService.id())
            .orElseThrow(() -> ApiException.notFound("Account not found"));
    }

    private Account locked(Long id) {
        return repository.findByIdAndUserIdForUpdate(id, currentUserService.id())
            .orElseThrow(() -> ApiException.notFound("Account not found"));
    }
}
