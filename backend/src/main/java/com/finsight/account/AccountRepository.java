package com.finsight.account;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {
    List<Account> findAllByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Account> findByIdAndUserId(Long id, Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from Account a where a.id = :id and a.user.id = :userId")
    Optional<Account> findByIdAndUserIdForUpdate(
        @Param("id") Long id,
        @Param("userId") Long userId
    );

    @Query("select coalesce(sum(a.currentBalance), 0) from Account a where a.user.id = :userId and a.active = true")
    BigDecimal sumActiveBalances(@Param("userId") Long userId);
}
