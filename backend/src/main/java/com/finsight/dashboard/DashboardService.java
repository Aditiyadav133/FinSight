package com.finsight.dashboard;

import com.finsight.account.AccountRepository;
import com.finsight.budget.BudgetRepository;
import com.finsight.budget.BudgetService;
import com.finsight.common.domain.DomainEnums.GoalStatus;
import com.finsight.common.domain.DomainEnums.MoneyFlow;
import com.finsight.common.dto.ApiModels.BudgetResponse;
import com.finsight.common.dto.ApiModels.CategoryTotal;
import com.finsight.common.dto.ApiModels.DashboardResponse;
import com.finsight.common.dto.ApiModels.Insight;
import com.finsight.common.dto.ApiModels.SavingsGoalResponse;
import com.finsight.common.dto.ApiModels.TrendPoint;
import com.finsight.common.mapper.DtoMapper;
import com.finsight.savingsgoal.SavingsGoalRepository;
import com.finsight.transaction.TransactionRepository;
import com.finsight.security.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final BudgetRepository budgetRepository;
    private final SavingsGoalRepository goalRepository;
    private final BudgetService budgetService;
    private final CurrentUserService currentUserService;

    @Transactional(readOnly = true)
    public DashboardResponse get(int month, int year) {
        Long userId = currentUserService.id();
        YearMonth period = YearMonth.of(year, month);
        YearMonth previous = period.minusMonths(1);

        BigDecimal income = sum(userId, MoneyFlow.INCOME, period);
        BigDecimal expense = sum(userId, MoneyFlow.EXPENSE, period);
        BigDecimal previousIncome = sum(userId, MoneyFlow.INCOME, previous);
        BigDecimal previousExpense = sum(userId, MoneyFlow.EXPENSE, previous);

        List<CategoryTotal> categoryTotals = categories(userId, period, expense);
        List<BudgetResponse> budgets = budgetRepository
            .findAllByUserIdAndMonthAndYearOrderByCategoryName(userId, month, year)
            .stream().map(budgetService::response).toList();
        List<SavingsGoalResponse> goals = goalRepository
            .findAllByUserIdAndStatusOrderByTargetDateAsc(userId, GoalStatus.ACTIVE)
            .stream().map(DtoMapper::goal).toList();

        return new DashboardResponse(
            month,
            year,
            income,
            expense,
            income.subtract(expense),
            accountRepository.sumActiveBalances(userId),
            percentChange(income, previousIncome),
            percentChange(expense, previousExpense),
            categoryTotals,
            trend(userId, period.minusMonths(5), period),
            transactionRepository.findTop8ByUserIdOrderByTransactionDateDescCreatedAtDesc(userId)
                .stream().map(DtoMapper::transaction).toList(),
            transactionRepository.findTop5ByUserIdAndTypeAndTransactionDateBetweenOrderByAmountDesc(
                userId,
                MoneyFlow.EXPENSE,
                period.atDay(1),
                period.atEndOfMonth()
            )
                .stream().map(DtoMapper::transaction).toList(),
            budgets,
            goals,
            insights(income, expense, previousExpense, categoryTotals, budgets)
        );
    }

    public List<CategoryTotal> categories(Long userId, YearMonth period, BigDecimal totalExpense) {
        return transactionRepository.expenseByCategory(
            userId, period.atDay(1), period.atEndOfMonth(), MoneyFlow.EXPENSE
        ).stream().map(row -> {
            BigDecimal amount = (BigDecimal) row[2];
            int percentage = totalExpense.signum() == 0
                ? 0
                : amount.multiply(BigDecimal.valueOf(100))
                    .divide(totalExpense, 0, RoundingMode.HALF_UP).intValue();
            return new CategoryTotal((String) row[0], (String) row[1], amount, percentage);
        }).toList();
    }

    public List<TrendPoint> trend(Long userId, YearMonth from, YearMonth to) {
        Map<YearMonth, BigDecimal[]> values = new LinkedHashMap<>();
        YearMonth cursor = from;
        while (!cursor.isAfter(to)) {
            values.put(cursor, new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO});
            cursor = cursor.plusMonths(1);
        }
        transactionRepository.monthlyTrend(
            userId, from.atDay(1), to.atEndOfMonth()
        ).forEach(row -> {
            YearMonth month = YearMonth.of((Integer) row[0], (Integer) row[1]);
            BigDecimal[] pair = values.get(month);
            if (pair != null) {
                MoneyFlow type = (MoneyFlow) row[2];
                pair[type == MoneyFlow.INCOME ? 0 : 1] = (BigDecimal) row[3];
            }
        });
        return values.entrySet().stream().map(entry ->
            new TrendPoint(
                entry.getKey().getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                entry.getValue()[0],
                entry.getValue()[1]
            )
        ).toList();
    }

    private BigDecimal sum(Long userId, MoneyFlow type, YearMonth period) {
        return transactionRepository.sumByUserAndTypeAndPeriod(
            userId, type, period.atDay(1), period.atEndOfMonth()
        );
    }

    private BigDecimal percentChange(BigDecimal current, BigDecimal previous) {
        if (previous.signum() == 0) {
            return BigDecimal.ZERO;
        }
        return current.subtract(previous)
            .multiply(BigDecimal.valueOf(100))
            .divide(previous, 1, RoundingMode.HALF_UP);
    }

    private List<Insight> insights(
        BigDecimal income,
        BigDecimal expense,
        BigDecimal previousExpense,
        List<CategoryTotal> categories,
        List<BudgetResponse> budgets
    ) {
        List<Insight> insights = new ArrayList<>();
        if (income.signum() > 0) {
            int savingsRate = income.subtract(expense)
                .multiply(BigDecimal.valueOf(100))
                .divide(income, 0, RoundingMode.HALF_UP)
                .intValue();
            insights.add(new Insight(
                savingsRate >= 20 ? "positive" : "warning",
                "Savings rate",
                "You retained " + savingsRate + "% of this month's income."
            ));
        }
        if (previousExpense.signum() > 0) {
            BigDecimal change = percentChange(expense, previousExpense);
            insights.add(new Insight(
                change.signum() <= 0 ? "positive" : "warning",
                "Spending direction",
                "Total spending is " + change.abs() + "% "
                    + (change.signum() <= 0 ? "lower" : "higher")
                    + " than last month."
            ));
        }
        budgets.stream()
            .filter(budget -> budget.utilizationPercentage() >= 80)
            .limit(2)
            .forEach(budget -> insights.add(new Insight(
                budget.overspent() ? "danger" : "warning",
                budget.categoryName() + " budget",
                budget.overspent()
                    ? "This budget is already over its limit."
                    : budget.utilizationPercentage() + "% of this budget has been used."
            )));
        if (categories.size() >= 3) {
            int topThree = categories.stream().limit(3).mapToInt(CategoryTotal::percentage).sum();
            insights.add(new Insight(
                "neutral",
                "Spending concentration",
                "Your top three categories account for " + topThree + "% of expenses."
            ));
        }
        if (insights.isEmpty()) {
            insights.add(new Insight(
                "neutral",
                "Build your baseline",
                "Add a few transactions to unlock meaningful monthly comparisons."
            ));
        }
        return insights;
    }
}
