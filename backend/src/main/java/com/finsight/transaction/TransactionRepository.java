package com.finsight.transaction;

import com.finsight.common.domain.DomainEnums.MoneyFlow;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<FinancialTransaction, Long>,
    JpaSpecificationExecutor<FinancialTransaction> {

    Optional<FinancialTransaction> findByIdAndUserId(Long id, Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select t from FinancialTransaction t where t.id = :id and t.user.id = :userId")
    Optional<FinancialTransaction> findByIdAndUserIdForUpdate(
        @Param("id") Long id,
        @Param("userId") Long userId
    );

    Page<FinancialTransaction> findByUserId(Long userId, Pageable pageable);
    List<FinancialTransaction> findTop8ByUserIdOrderByTransactionDateDescCreatedAtDesc(Long userId);
    List<FinancialTransaction> findTop5ByUserIdAndTypeOrderByAmountDesc(Long userId, MoneyFlow type);
    List<FinancialTransaction> findTop5ByUserIdAndTypeAndTransactionDateBetweenOrderByAmountDesc(
        Long userId,
        MoneyFlow type,
        LocalDate from,
        LocalDate to
    );
    long countByUserId(Long userId);
    boolean existsByAccountId(Long accountId);
    boolean existsByCategoryId(Long categoryId);

    @Query("""
        select coalesce(sum(t.amount), 0) from FinancialTransaction t
        where t.user.id = :userId and t.type = :type
          and t.transactionDate between :start and :end
        """)
    BigDecimal sumByUserAndTypeAndPeriod(
        @Param("userId") Long userId,
        @Param("type") MoneyFlow type,
        @Param("start") LocalDate start,
        @Param("end") LocalDate end
    );

    @Query("""
        select coalesce(sum(t.amount), 0) from FinancialTransaction t
        where t.user.id = :userId and t.type = :type and t.category.id = :categoryId
          and t.transactionDate between :start and :end
        """)
    BigDecimal sumExpenseByCategoryAndPeriod(
        @Param("userId") Long userId,
        @Param("categoryId") Long categoryId,
        @Param("start") LocalDate start,
        @Param("end") LocalDate end,
        @Param("type") MoneyFlow type
    );

    @Query("""
        select t.category.name, t.category.color, sum(t.amount)
        from FinancialTransaction t
        where t.user.id = :userId and t.type = :type
          and t.transactionDate between :start and :end
        group by t.category.id, t.category.name, t.category.color
        order by sum(t.amount) desc
        """)
    List<Object[]> expenseByCategory(
        @Param("userId") Long userId,
        @Param("start") LocalDate start,
        @Param("end") LocalDate end,
        @Param("type") MoneyFlow type
    );

    @Query("""
        select year(t.transactionDate), month(t.transactionDate), t.type, sum(t.amount)
        from FinancialTransaction t
        where t.user.id = :userId and t.transactionDate between :start and :end
        group by year(t.transactionDate), month(t.transactionDate), t.type
        order by year(t.transactionDate), month(t.transactionDate)
        """)
    List<Object[]> monthlyTrend(
        @Param("userId") Long userId,
        @Param("start") LocalDate start,
        @Param("end") LocalDate end
    );

    @Query("""
        select t.account.name, t.type, sum(t.amount)
        from FinancialTransaction t
        where t.user.id = :userId and t.transactionDate between :start and :end
        group by t.account.id, t.account.name, t.type
        order by t.account.name
        """)
    List<Object[]> totalsByAccount(
        @Param("userId") Long userId,
        @Param("start") LocalDate start,
        @Param("end") LocalDate end
    );

    @Query("select coalesce(sum(t.amount), 0) from FinancialTransaction t")
    BigDecimal totalRecordedVolume();
}
