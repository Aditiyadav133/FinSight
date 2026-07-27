package com.finsight.transaction;

import com.finsight.common.domain.DomainEnums.MoneyFlow;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.time.LocalDate;

public final class TransactionSpecifications {
    private TransactionSpecifications() {
    }

    public static Specification<FinancialTransaction> filter(
        Long userId,
        LocalDate from,
        LocalDate to,
        MoneyFlow type,
        Long accountId,
        Long categoryId,
        BigDecimal minAmount,
        BigDecimal maxAmount,
        String keyword
    ) {
        return (root, query, cb) -> {
            var predicate = cb.equal(root.get("user").get("id"), userId);
            if (from != null) {
                predicate = cb.and(predicate, cb.greaterThanOrEqualTo(root.get("transactionDate"), from));
            }
            if (to != null) {
                predicate = cb.and(predicate, cb.lessThanOrEqualTo(root.get("transactionDate"), to));
            }
            if (type != null) {
                predicate = cb.and(predicate, cb.equal(root.get("type"), type));
            }
            if (accountId != null) {
                predicate = cb.and(predicate, cb.equal(root.get("account").get("id"), accountId));
            }
            if (categoryId != null) {
                predicate = cb.and(predicate, cb.equal(root.get("category").get("id"), categoryId));
            }
            if (minAmount != null) {
                predicate = cb.and(predicate, cb.greaterThanOrEqualTo(root.get("amount"), minAmount));
            }
            if (maxAmount != null) {
                predicate = cb.and(predicate, cb.lessThanOrEqualTo(root.get("amount"), maxAmount));
            }
            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.trim().toLowerCase() + "%";
                predicate = cb.and(predicate, cb.or(
                    cb.like(cb.lower(root.get("description")), pattern),
                    cb.like(cb.lower(root.get("merchant")), pattern),
                    cb.like(cb.lower(root.get("notes")), pattern)
                ));
            }
            return predicate;
        };
    }
}
