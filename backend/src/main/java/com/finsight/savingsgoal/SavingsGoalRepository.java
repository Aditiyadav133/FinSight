package com.finsight.savingsgoal;

import com.finsight.common.domain.DomainEnums.GoalStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SavingsGoalRepository extends JpaRepository<SavingsGoal, Long> {
    List<SavingsGoal> findAllByUserIdOrderByTargetDateAsc(Long userId);
    List<SavingsGoal> findAllByUserIdAndStatusOrderByTargetDateAsc(Long userId, GoalStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select g from SavingsGoal g where g.id = :id and g.user.id = :userId")
    Optional<SavingsGoal> findByIdAndUserIdForUpdate(
        @Param("id") Long id,
        @Param("userId") Long userId
    );
}
