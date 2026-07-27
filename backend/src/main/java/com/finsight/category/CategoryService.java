package com.finsight.category;

import com.finsight.audit.AuditService;
import com.finsight.common.dto.ApiModels.CategoryRequest;
import com.finsight.common.dto.ApiModels.CategoryResponse;
import com.finsight.common.mapper.DtoMapper;
import com.finsight.exception.ApiException;
import com.finsight.security.CurrentUserService;
import com.finsight.user.AppUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {
    private final CategoryRepository repository;
    private final CurrentUserService currentUserService;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public List<CategoryResponse> list() {
        return repository.findAvailable(currentUserService.id())
            .stream().map(DtoMapper::category).toList();
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        AppUser user = currentUserService.get();
        if (repository.existsByNameIgnoreCaseAndTypeAndUserId(request.name(), request.type(), user.getId())) {
            throw ApiException.conflict("A category with this name and type already exists");
        }
        Category category = new Category();
        category.setName(request.name().trim());
        category.setType(request.type());
        category.setIcon(request.icon());
        category.setColor(request.color());
        category.setSystemCategory(false);
        category.setActive(true);
        category.setUser(user);
        repository.save(category);
        auditService.record(user, "CATEGORY_CREATED", "Category", category.getId(), category.getName());
        return DtoMapper.category(category);
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = ownedCustom(id);
        category.setName(request.name().trim());
        category.setType(request.type());
        category.setIcon(request.icon());
        category.setColor(request.color());
        repository.save(category);
        auditService.record(category.getUser(), "CATEGORY_UPDATED", "Category", id, category.getName());
        return DtoMapper.category(category);
    }

    @Transactional
    public void deactivate(Long id) {
        Category category = ownedCustom(id);
        category.setActive(false);
        repository.save(category);
        auditService.record(category.getUser(), "CATEGORY_DEACTIVATED", "Category", id, category.getName());
    }

    public Category available(Long id) {
        Category category = repository.findById(id)
            .orElseThrow(() -> ApiException.notFound("Category not found"));
        if (!category.isActive()) {
            throw ApiException.badRequest("Category is inactive");
        }
        if (!category.isSystemCategory()
            && (category.getUser() == null || !category.getUser().getId().equals(currentUserService.id()))) {
            throw ApiException.forbidden("Category does not belong to the current user");
        }
        return category;
    }

    private Category ownedCustom(Long id) {
        Category category = repository.findByIdAndUserId(id, currentUserService.id())
            .orElseThrow(() -> ApiException.notFound("Custom category not found"));
        if (category.isSystemCategory()) {
            throw ApiException.forbidden("System categories cannot be modified");
        }
        return category;
    }
}
