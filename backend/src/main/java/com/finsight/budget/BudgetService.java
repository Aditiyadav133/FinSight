package com.finsight.budget;

import com.finsight.audit.AuditService;
import com.finsight.category.Category;
import com.finsight.category.CategoryRepository;
import com.finsight.common.domain.DomainEnums.MoneyFlow;
import com.finsight.common.dto.ApiModels.BudgetRequest;
import com.finsight.common.dto.ApiModels.BudgetResponse;
import com.finsight.common.mapper.DtoMapper;
import com.finsight.exception.ApiException;
import com.finsight.security.CurrentUserService;
import com.finsight.transaction.TransactionRepository;
import com.finsight.user.AppUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BudgetService {
    private final BudgetRepository repository;
    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;
    private final CurrentUserService currentUserService;
    private final AuditService auditService;

    @Transactional
    public BudgetResponse create(BudgetRequest request) {
        AppUser user = currentUserService.get();
        if (repository.existsByUserIdAndCategoryIdAndMonthAndYear(
            user.getId(), request.categoryId(), request.month(), request.year()
        )) {
            throw ApiException.conflict("A budget already exists for this category and month");
        }
        Category category = expenseCategory(request.categoryId(), user.getId());
        Budget budget = new Budget();
        budget.setMonth(request.month());
        budget.setYear(request.year());
        budget.setLimitAmount(request.limitAmount());
        budget.setCategory(category);
        budget.setUser(user);
        repository.save(budget);
        auditService.record(user, "BUDGET_CREATED", "Budget", budget.getId(), category.getName());
        return response(budget);
    }

    @Transactional(readOnly = true)
    public List<BudgetResponse> list(int month, int year) {
        return repository.findAllByUserIdAndMonthAndYearOrderByCategoryName(
            currentUserService.id(), month, year
        ).stream().map(this::response).toList();
    }

    @Transactional
    public BudgetResponse update(Long id, BudgetRequest request) {
        Budget budget = owned(id);
        boolean periodChanged = budget.getMonth() != request.month()
            || budget.getYear() != request.year()
            || !budget.getCategory().getId().equals(request.categoryId());
        if (periodChanged && repository.existsByUserIdAndCategoryIdAndMonthAndYear(
            currentUserService.id(), request.categoryId(), request.month(), request.year()
        )) {
            throw ApiException.conflict("A budget already exists for this category and month");
        }
        budget.setMonth(request.month());
        budget.setYear(request.year());
        budget.setLimitAmount(request.limitAmount());
        budget.setCategory(expenseCategory(request.categoryId(), currentUserService.id()));
        repository.save(budget);
        auditService.record(budget.getUser(), "BUDGET_UPDATED", "Budget", id, budget.getCategory().getName());
        return response(budget);
    }

    @Transactional
    public void delete(Long id) {
        Budget budget = owned(id);
        repository.delete(budget);
        auditService.record(budget.getUser(), "BUDGET_DELETED", "Budget", id, budget.getCategory().getName());
    }

    public BudgetResponse response(Budget budget) {
        YearMonth period = YearMonth.of(budget.getYear(), budget.getMonth());
        BigDecimal spent = transactionRepository.sumExpenseByCategoryAndPeriod(
            budget.getUser().getId(),
            budget.getCategory().getId(),
            period.atDay(1),
            period.atEndOfMonth(),
            MoneyFlow.EXPENSE
        );
        return DtoMapper.budget(budget, spent);
    }

    private Budget owned(Long id) {
        return repository.findByIdAndUserId(id, currentUserService.id())
            .orElseThrow(() -> ApiException.notFound("Budget not found"));
    }

    private Category expenseCategory(Long id, Long userId) {
        Category category = categoryRepository.findById(id)
            .orElseThrow(() -> ApiException.notFound("Category not found"));
        boolean permitted = category.isSystemCategory()
            || (category.getUser() != null && category.getUser().getId().equals(userId));
        if (!permitted || !category.isActive() || category.getType() != MoneyFlow.EXPENSE) {
            throw ApiException.badRequest("Budget requires an active expense category");
        }
        return category;
    }
}
