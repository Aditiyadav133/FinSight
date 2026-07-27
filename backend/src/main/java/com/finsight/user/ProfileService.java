package com.finsight.user;

import com.finsight.audit.AuditService;
import com.finsight.common.dto.ApiModels.ChangePasswordRequest;
import com.finsight.common.dto.ApiModels.UpdateProfileRequest;
import com.finsight.common.dto.ApiModels.UserResponse;
import com.finsight.common.mapper.DtoMapper;
import com.finsight.exception.ApiException;
import com.finsight.security.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProfileService {
    private final UserRepository repository;
    private final CurrentUserService currentUserService;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;

    @Transactional
    public UserResponse update(UpdateProfileRequest request) {
        AppUser user = currentUserService.get();
        user.setFullName(request.fullName().trim());
        user.setPreferredCurrency(request.preferredCurrency());
        repository.save(user);
        auditService.record(user, "PROFILE_UPDATED", "User", user.getId(), "Profile preferences updated");
        return DtoMapper.user(user);
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        AppUser user = currentUserService.get();
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw ApiException.badRequest("Current password is incorrect");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw ApiException.badRequest("New password must be different");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        repository.save(user);
        auditService.record(user, "PASSWORD_CHANGED", "User", user.getId(), "Password changed");
    }
}
