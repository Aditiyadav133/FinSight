package com.finsight.budget;

import com.finsight.category.Category;
import com.finsight.common.domain.BaseEntity;
import com.finsight.user.AppUser;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(
    name = "budgets",
    uniqueConstraints = @UniqueConstraint(
        name = "uq_budget_period",
        columnNames = {"user_id", "category_id", "month_number", "year_number"}
    )
)
public class Budget extends BaseEntity {
    @Column(name = "month_number", nullable = false)
    private int month;

    @Column(name = "year_number", nullable = false)
    private int year;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal limitAmount;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;
}
