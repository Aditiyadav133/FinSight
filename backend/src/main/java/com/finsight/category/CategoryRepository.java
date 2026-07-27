package com.finsight.category;

import com.finsight.common.domain.DomainEnums.MoneyFlow;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    @Query("""
        select c from Category c
        where c.active = true and (c.systemCategory = true or c.user.id = :userId)
        order by c.type, c.name
        """)
    List<Category> findAvailable(@Param("userId") Long userId);

    Optional<Category> findByIdAndUserId(Long id, Long userId);
    Optional<Category> findByIdAndSystemCategoryTrue(Long id);
    Optional<Category> findFirstByNameAndSystemCategoryTrue(String name);
    boolean existsByNameIgnoreCaseAndTypeAndUserId(String name, MoneyFlow type, Long userId);
}
