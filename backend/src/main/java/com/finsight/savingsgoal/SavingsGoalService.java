package com.finsight.savingsgoal;

import com.finsight.audit.AuditService;
import com.finsight.common.domain.DomainEnums.GoalStatus;
import com.finsight.common.dto.ApiModels.ContributionRequest;
import com.finsight.common.dto.ApiModels.SavingsGoalRequest;
import com.finsight.common.dto.ApiModels.SavingsGoalResponse;
import com.finsight.common.mapper.DtoMapper;
import com.finsight.exception.ApiException;
import com.finsight.security.CurrentUserService;
import com.finsight.user.AppUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SavingsGoalService {
    private final SavingsGoalRepository repository;
    private final CurrentUserService currentUserService;
    private final AuditService auditService;

    @Transactional
    public SavingsGoalResponse create(SavingsGoalRequest request) {
        AppUser user = currentUserService.get();
        SavingsGoal goal = new SavingsGoal();
        goal.setName(request.name().trim());
        goal.setTargetAmount(request.targetAmount());
        goal.setCurrentAmount(BigDecimal.ZERO);
        goal.setTargetDate(request.targetDate());
        goal.setStatus(GoalStatus.ACTIVE);
        goal.setUser(user);
        repository.save(goal);
        auditService.record(user, "GOAL_CREATED", "SavingsGoal", goal.getId(), goal.getName());
        return DtoMapper.goal(goal);
    }

    @Transactional(readOnly = true)
    public List<SavingsGoalResponse> list() {
        return repository.findAllByUserIdOrderByTargetDateAsc(currentUserService.id())
            .stream().map(DtoMapper::goal).toList();
    }

    @Transactional
    public SavingsGoalResponse update(Long id, SavingsGoalRequest request) {
        SavingsGoal goal = locked(id);
        if (request.targetAmount().compareTo(goal.getCurrentAmount()) < 0) {
            throw ApiException.badRequest("Target amount cannot be below existing contributions");
        }
        goal.setName(request.name().trim());
        goal.setTargetAmount(request.targetAmount());
        goal.setTargetDate(request.targetDate());
        refreshStatus(goal);
        repository.save(goal);
        auditService.record(goal.getUser(), "GOAL_UPDATED", "SavingsGoal", id, goal.getName());
        return DtoMapper.goal(goal);
    }

    @Transactional
    public SavingsGoalResponse contribute(Long id, ContributionRequest request) {
        SavingsGoal goal = locked(id);
        if (goal.getStatus() != GoalStatus.ACTIVE) {
            throw ApiException.badRequest("Only active goals can receive contributions");
        }
        BigDecimal updated = goal.getCurrentAmount().add(request.amount());
        if (updated.compareTo(goal.getTargetAmount()) > 0) {
            throw ApiException.badRequest("Contribution exceeds the remaining goal amount");
        }
        goal.setCurrentAmount(updated);
        refreshStatus(goal);
        repository.save(goal);
        auditService.record(goal.getUser(), "GOAL_CONTRIBUTION", "SavingsGoal", id, request.amount().toPlainString());
        return DtoMapper.goal(goal);
    }

    @Transactional
    public SavingsGoalResponse archive(Long id) {
        SavingsGoal goal = locked(id);
        goal.setStatus(GoalStatus.ARCHIVED);
        repository.save(goal);
        auditService.record(goal.getUser(), "GOAL_ARCHIVED", "SavingsGoal", id, goal.getName());
        return DtoMapper.goal(goal);
    }

    private void refreshStatus(SavingsGoal goal) {
        goal.setStatus(
            goal.getCurrentAmount().compareTo(goal.getTargetAmount()) >= 0
                ? GoalStatus.COMPLETED
                : GoalStatus.ACTIVE
        );
    }

    private SavingsGoal locked(Long id) {
        return repository.findByIdAndUserIdForUpdate(id, currentUserService.id())
            .orElseThrow(() -> ApiException.notFound("Savings goal not found"));
    }
}
