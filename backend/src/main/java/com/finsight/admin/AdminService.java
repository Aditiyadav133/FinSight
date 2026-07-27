package com.finsight.admin;

import com.finsight.audit.AuditLogRepository;
import com.finsight.audit.AuditService;
import com.finsight.common.domain.DomainEnums.UserStatus;
import com.finsight.common.dto.ApiModels.AdminStats;
import com.finsight.common.dto.ApiModels.AdminUserResponse;
import com.finsight.common.dto.ApiModels.AuditResponse;
import com.finsight.common.dto.ApiModels.PageResponse;
import com.finsight.common.mapper.DtoMapper;
import com.finsight.exception.ApiException;
import com.finsight.security.CurrentUserService;
import com.finsight.transaction.TransactionRepository;
import com.finsight.user.AppUser;
import com.finsight.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminService {
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final AuditLogRepository auditRepository;
    private final CurrentUserService currentUserService;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public PageResponse<AdminUserResponse> users(int page, int size) {
        Page<AppUser> result = userRepository.findAll(
            PageRequest.of(
                Math.max(0, page),
                Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "createdAt")
            )
        );
        return new PageResponse<>(
            result.getContent().stream().map(DtoMapper::adminUser).toList(),
            result.getNumber(),
            result.getSize(),
            result.getTotalElements(),
            result.getTotalPages(),
            result.isFirst(),
            result.isLast()
        );
    }

    @Transactional
    public AdminUserResponse toggleStatus(Long id) {
        AppUser current = currentUserService.get();
        if (current.getId().equals(id)) {
            throw ApiException.badRequest("An admin cannot disable their own account");
        }
        AppUser user = userRepository.findById(id)
            .orElseThrow(() -> ApiException.notFound("User not found"));
        user.setStatus(
            user.getStatus() == UserStatus.ACTIVE
                ? UserStatus.DISABLED
                : UserStatus.ACTIVE
        );
        userRepository.save(user);
        auditService.record(
            current,
            user.getStatus() == UserStatus.ACTIVE ? "USER_ACTIVATED" : "USER_DISABLED",
            "User",
            id,
            user.getEmail()
        );
        return DtoMapper.adminUser(user);
    }

    @Transactional(readOnly = true)
    public AdminStats stats() {
        return new AdminStats(
            userRepository.count(),
            userRepository.countByStatus(UserStatus.ACTIVE),
            transactionRepository.count(),
            transactionRepository.totalRecordedVolume()
        );
    }

    @Transactional(readOnly = true)
    public PageResponse<AuditResponse> audit(int page, int size) {
        var result = auditRepository.findAllByOrderByTimestampDesc(
            PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100))
        );
        return new PageResponse<>(
            result.getContent().stream().map(DtoMapper::audit).toList(),
            result.getNumber(),
            result.getSize(),
            result.getTotalElements(),
            result.getTotalPages(),
            result.isFirst(),
            result.isLast()
        );
    }
}
