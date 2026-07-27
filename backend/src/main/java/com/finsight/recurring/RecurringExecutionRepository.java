package com.finsight.recurring;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;

public interface RecurringExecutionRepository extends JpaRepository<RecurringExecution, Long> {
    boolean existsByRecurringTransactionIdAndScheduledDate(Long recurringId, LocalDate scheduledDate);
}
