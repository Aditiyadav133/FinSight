package com.finsight.dashboard;

import com.finsight.common.domain.DomainEnums.MoneyFlow;
import com.finsight.common.dto.ApiModels.ReportResponse;
import com.finsight.common.mapper.DtoMapper;
import com.finsight.exception.ApiException;
import com.finsight.security.CurrentUserService;
import com.finsight.transaction.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;

@Service
@RequiredArgsConstructor
public class ReportService {
    private final TransactionRepository transactionRepository;
    private final DashboardService dashboardService;
    private final CurrentUserService currentUserService;

    @Transactional(readOnly = true)
    public ReportResponse get(LocalDate from, LocalDate to) {
        if (to.isBefore(from)) {
            throw ApiException.badRequest("End date cannot be before start date");
        }
        Long userId = currentUserService.id();
        BigDecimal income = transactionRepository.sumByUserAndTypeAndPeriod(userId, MoneyFlow.INCOME, from, to);
        BigDecimal expense = transactionRepository.sumByUserAndTypeAndPeriod(userId, MoneyFlow.EXPENSE, from, to);
        YearMonth startMonth = YearMonth.from(from);
        YearMonth endMonth = YearMonth.from(to);
        return new ReportResponse(
            from,
            to,
            income,
            expense,
            income.subtract(expense),
            transactionRepository.expenseByCategory(
                userId, from, to, MoneyFlow.EXPENSE
            ).stream().map(row -> {
                BigDecimal amount = (BigDecimal) row[2];
                int percent = expense.signum() == 0
                    ? 0
                    : amount.multiply(BigDecimal.valueOf(100))
                        .divide(expense, 0, java.math.RoundingMode.HALF_UP).intValue();
                return new com.finsight.common.dto.ApiModels.CategoryTotal(
                    (String) row[0], (String) row[1], amount, percent
                );
            }).toList(),
            dashboardService.trend(userId, startMonth, endMonth),
            transactionRepository.findTop5ByUserIdAndTypeAndTransactionDateBetweenOrderByAmountDesc(
                userId, MoneyFlow.EXPENSE, from, to
            )
                .stream()
                .map(DtoMapper::transaction).toList(),
            accountBreakdown(userId, from, to)
        );
    }

    private java.util.List<com.finsight.common.dto.ApiModels.AccountTotal> accountBreakdown(
        Long userId,
        LocalDate from,
        LocalDate to
    ) {
        java.util.Map<String, BigDecimal[]> values = new java.util.LinkedHashMap<>();
        transactionRepository.totalsByAccount(userId, from, to).forEach(row -> {
            String name = (String) row[0];
            MoneyFlow type = (MoneyFlow) row[1];
            BigDecimal[] pair = values.computeIfAbsent(
                name,
                ignored -> new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO}
            );
            pair[type == MoneyFlow.INCOME ? 0 : 1] = (BigDecimal) row[2];
        });
        return values.entrySet().stream().map(entry ->
            new com.finsight.common.dto.ApiModels.AccountTotal(
                entry.getKey(), entry.getValue()[0], entry.getValue()[1]
            )
        ).toList();
    }
}
