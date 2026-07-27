package com.finsight.common.mapper;

import com.finsight.account.Account;
import com.finsight.audit.AuditLog;
import com.finsight.budget.Budget;
import com.finsight.category.Category;
import com.finsight.common.dto.ApiModels.AccountResponse;
import com.finsight.common.dto.ApiModels.AdminUserResponse;
import com.finsight.common.dto.ApiModels.AuditResponse;
import com.finsight.common.dto.ApiModels.BudgetResponse;
import com.finsight.common.dto.ApiModels.CategoryResponse;
import com.finsight.common.dto.ApiModels.RecurringResponse;
import com.finsight.common.dto.ApiModels.SavingsGoalResponse;
import com.finsight.common.dto.ApiModels.TransactionResponse;
import com.finsight.common.dto.ApiModels.UserResponse;
import com.finsight.recurring.RecurringTransaction;
import com.finsight.savingsgoal.SavingsGoal;
import com.finsight.transaction.FinancialTransaction;
import com.finsight.user.AppUser;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class DtoMapper {
    private DtoMapper() {
    }

    public static UserResponse user(AppUser user) {
        return new UserResponse(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getRole(),
            user.getStatus(),
            user.getPreferredCurrency(),
            user.getCreatedAt()
        );
    }

    public static AdminUserResponse adminUser(AppUser user) {
        return new AdminUserResponse(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getRole(),
            user.getStatus(),
            user.getPreferredCurrency(),
            user.getCreatedAt()
        );
    }

    public static AccountResponse account(Account account) {
        return new AccountResponse(
            account.getId(),
            account.getName(),
            account.getType(),
            account.getOpeningBalance(),
            account.getCurrentBalance(),
            account.getCurrency(),
            account.isActive(),
            account.getCreatedAt()
        );
    }

    public static CategoryResponse category(Category category) {
        return new CategoryResponse(
            category.getId(),
            category.getName(),
            category.getType(),
            category.getIcon(),
            category.getColor(),
            category.isSystemCategory(),
            category.isActive()
        );
    }

    public static TransactionResponse transaction(FinancialTransaction transaction) {
        return new TransactionResponse(
            transaction.getId(),
            transaction.getType(),
            transaction.getAmount(),
            transaction.getTransactionDate(),
            transaction.getDescription(),
            transaction.getMerchant(),
            transaction.getNotes(),
            transaction.getAccount().getId(),
            transaction.getAccount().getName(),
            transaction.getCategory().getId(),
            transaction.getCategory().getName(),
            transaction.getCategory().getColor(),
            transaction.getRecurringTransaction() == null
                ? null
                : transaction.getRecurringTransaction().getId(),
            transaction.getCreatedAt()
        );
    }

    public static BudgetResponse budget(Budget budget, BigDecimal spent) {
        BigDecimal remaining = budget.getLimitAmount().subtract(spent);
        int percentage = budget.getLimitAmount().signum() == 0
            ? 0
            : spent.multiply(BigDecimal.valueOf(100))
                .divide(budget.getLimitAmount(), 0, RoundingMode.HALF_UP)
                .intValue();
        return new BudgetResponse(
            budget.getId(),
            budget.getMonth(),
            budget.getYear(),
            budget.getLimitAmount(),
            budget.getCategory().getId(),
            budget.getCategory().getName(),
            budget.getCategory().getColor(),
            spent,
            remaining.max(BigDecimal.ZERO),
            percentage,
            remaining.signum() < 0
        );
    }

    public static RecurringResponse recurring(RecurringTransaction recurring) {
        return new RecurringResponse(
            recurring.getId(),
            recurring.getType(),
            recurring.getAmount(),
            recurring.getDescription(),
            recurring.getAccount().getId(),
            recurring.getAccount().getName(),
            recurring.getCategory().getId(),
            recurring.getCategory().getName(),
            recurring.getFrequency(),
            recurring.getStartDate(),
            recurring.getNextExecutionDate(),
            recurring.getEndDate(),
            recurring.isActive()
        );
    }

    public static SavingsGoalResponse goal(SavingsGoal goal) {
        BigDecimal remaining = goal.getTargetAmount().subtract(goal.getCurrentAmount()).max(BigDecimal.ZERO);
        int percentage = goal.getTargetAmount().signum() == 0
            ? 0
            : goal.getCurrentAmount().multiply(BigDecimal.valueOf(100))
                .divide(goal.getTargetAmount(), 0, RoundingMode.HALF_UP)
                .min(BigDecimal.valueOf(100))
                .intValue();
        return new SavingsGoalResponse(
            goal.getId(),
            goal.getName(),
            goal.getTargetAmount(),
            goal.getCurrentAmount(),
            remaining,
            percentage,
            goal.getTargetDate(),
            goal.getStatus()
        );
    }

    public static AuditResponse audit(AuditLog log) {
        return new AuditResponse(
            log.getId(),
            log.getAction(),
            log.getEntityType(),
            log.getEntityId(),
            log.getUser() == null ? null : log.getUser().getEmail(),
            log.getTimestamp(),
            log.getSummary()
        );
    }
}
