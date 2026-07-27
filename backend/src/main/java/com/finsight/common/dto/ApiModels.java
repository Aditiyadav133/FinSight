package com.finsight.common.dto;

import com.finsight.common.domain.DomainEnums.AccountType;
import com.finsight.common.domain.DomainEnums.Frequency;
import com.finsight.common.domain.DomainEnums.GoalStatus;
import com.finsight.common.domain.DomainEnums.MoneyFlow;
import com.finsight.common.domain.DomainEnums.Role;
import com.finsight.common.domain.DomainEnums.UserStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public final class ApiModels {
    private ApiModels() {
    }

    public record RegisterRequest(
        @NotBlank @Size(min = 2, max = 120) String fullName,
        @NotBlank @Email @Size(max = 190) String email,
        @NotBlank
        @Size(min = 8, max = 72)
        @Pattern(
            regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$",
            message = "Password must contain uppercase, lowercase and a number"
        )
        String password
    ) {
    }

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {
    }

    public record AuthResponse(String accessToken, long expiresInSeconds, UserResponse user) {
    }

    public record UserResponse(
        Long id,
        String fullName,
        String email,
        Role role,
        UserStatus status,
        String preferredCurrency,
        Instant createdAt
    ) {
    }

    public record UpdateProfileRequest(
        @NotBlank @Size(min = 2, max = 120) String fullName,
        @NotBlank @Pattern(regexp = "^[A-Z]{3}$") String preferredCurrency
    ) {
    }

    public record ChangePasswordRequest(
        @NotBlank String currentPassword,
        @NotBlank
        @Size(min = 8, max = 72)
        @Pattern(
            regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$",
            message = "Password must contain uppercase, lowercase and a number"
        )
        String newPassword
    ) {
    }

    public record AccountRequest(
        @NotBlank @Size(max = 100) String name,
        @NotNull AccountType type,
        @NotNull @DecimalMin(value = "0.00") BigDecimal openingBalance,
        @NotBlank @Pattern(regexp = "^[A-Z]{3}$") String currency
    ) {
    }

    public record AccountUpdateRequest(
        @NotBlank @Size(max = 100) String name,
        @NotNull AccountType type,
        @NotBlank @Pattern(regexp = "^[A-Z]{3}$") String currency
    ) {
    }

    public record AccountResponse(
        Long id,
        String name,
        AccountType type,
        BigDecimal openingBalance,
        BigDecimal currentBalance,
        String currency,
        boolean active,
        Instant createdAt
    ) {
    }

    public record AccountSummary(BigDecimal combinedBalance, int activeAccounts, String currency) {
    }

    public record CategoryRequest(
        @NotBlank @Size(max = 80) String name,
        @NotNull MoneyFlow type,
        @NotBlank @Size(max = 50) String icon,
        @NotBlank @Pattern(regexp = "^#[0-9A-Fa-f]{6}$") String color
    ) {
    }

    public record CategoryResponse(
        Long id,
        String name,
        MoneyFlow type,
        String icon,
        String color,
        boolean systemCategory,
        boolean active
    ) {
    }

    public record TransactionRequest(
        @NotNull MoneyFlow type,
        @NotNull @DecimalMin(value = "0.01") BigDecimal amount,
        @NotNull LocalDate transactionDate,
        @NotBlank @Size(max = 180) String description,
        @Size(max = 120) String merchant,
        @Size(max = 500) String notes,
        @NotNull Long accountId,
        @NotNull Long categoryId
    ) {
    }

    public record TransactionResponse(
        Long id,
        MoneyFlow type,
        BigDecimal amount,
        LocalDate transactionDate,
        String description,
        String merchant,
        String notes,
        Long accountId,
        String accountName,
        Long categoryId,
        String categoryName,
        String categoryColor,
        Long recurringTransactionId,
        Instant createdAt
    ) {
    }

    public record BudgetRequest(
        @Min(1) @Max(12) int month,
        @Min(2020) @Max(2200) int year,
        @NotNull @DecimalMin("0.01") BigDecimal limitAmount,
        @NotNull Long categoryId
    ) {
    }

    public record BudgetResponse(
        Long id,
        int month,
        int year,
        BigDecimal limitAmount,
        Long categoryId,
        String categoryName,
        String categoryColor,
        BigDecimal spentAmount,
        BigDecimal remainingAmount,
        int utilizationPercentage,
        boolean overspent
    ) {
    }

    public record RecurringRequest(
        @NotNull MoneyFlow type,
        @NotNull @DecimalMin("0.01") BigDecimal amount,
        @NotBlank @Size(max = 180) String description,
        @NotNull Long accountId,
        @NotNull Long categoryId,
        @NotNull Frequency frequency,
        @NotNull LocalDate startDate,
        LocalDate endDate
    ) {
    }

    public record RecurringResponse(
        Long id,
        MoneyFlow type,
        BigDecimal amount,
        String description,
        Long accountId,
        String accountName,
        Long categoryId,
        String categoryName,
        Frequency frequency,
        LocalDate startDate,
        LocalDate nextExecutionDate,
        LocalDate endDate,
        boolean active
    ) {
    }

    public record SavingsGoalRequest(
        @NotBlank @Size(max = 120) String name,
        @NotNull @DecimalMin("1.00") BigDecimal targetAmount,
        @NotNull @Future LocalDate targetDate
    ) {
    }

    public record ContributionRequest(@NotNull @DecimalMin("0.01") BigDecimal amount) {
    }

    public record SavingsGoalResponse(
        Long id,
        String name,
        BigDecimal targetAmount,
        BigDecimal currentAmount,
        BigDecimal remainingAmount,
        int progressPercentage,
        LocalDate targetDate,
        GoalStatus status
    ) {
    }

    public record CategoryTotal(String name, String color, BigDecimal amount, int percentage) {
    }

    public record TrendPoint(String label, BigDecimal income, BigDecimal expense) {
    }

    public record AccountTotal(String name, BigDecimal income, BigDecimal expense) {
    }

    public record Insight(String level, String title, String message) {
    }

    public record DashboardResponse(
        int month,
        int year,
        BigDecimal totalIncome,
        BigDecimal totalExpense,
        BigDecimal netSavings,
        BigDecimal combinedBalance,
        BigDecimal incomeChangePercentage,
        BigDecimal expenseChangePercentage,
        List<CategoryTotal> expenseByCategory,
        List<TrendPoint> trend,
        List<TransactionResponse> recentTransactions,
        List<TransactionResponse> largestExpenses,
        List<BudgetResponse> budgets,
        List<SavingsGoalResponse> savingsGoals,
        List<Insight> insights
    ) {
    }

    public record ReportResponse(
        LocalDate from,
        LocalDate to,
        BigDecimal totalIncome,
        BigDecimal totalExpense,
        BigDecimal netSavings,
        List<CategoryTotal> expenseByCategory,
        List<TrendPoint> trend,
        List<TransactionResponse> highestTransactions,
        List<AccountTotal> accountBreakdown
    ) {
    }

    public record PageResponse<T>(
        List<T> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last
    ) {
    }

    public record AdminUserResponse(
        Long id,
        String fullName,
        String email,
        Role role,
        UserStatus status,
        String preferredCurrency,
        Instant createdAt
    ) {
    }

    public record AdminStats(long totalUsers, long activeUsers, long totalTransactions, BigDecimal totalRecordedVolume) {
    }

    public record AuditResponse(
        Long id,
        String action,
        String entityType,
        Long entityId,
        String userEmail,
        Instant timestamp,
        String summary
    ) {
    }

    public record ApiError(
        Instant timestamp,
        int status,
        String error,
        String message,
        String path,
        Map<String, String> fieldErrors
    ) {
    }
}
