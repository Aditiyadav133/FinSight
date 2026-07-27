package com.finsight.auth;

import com.finsight.audit.AuditService;
import com.finsight.common.domain.DomainEnums.Role;
import com.finsight.common.domain.DomainEnums.UserStatus;
import com.finsight.common.dto.ApiModels.AuthResponse;
import com.finsight.common.dto.ApiModels.LoginRequest;
import com.finsight.common.dto.ApiModels.RegisterRequest;
import com.finsight.common.mapper.DtoMapper;
import com.finsight.exception.ApiException;
import com.finsight.security.JwtService;
import com.finsight.user.AppUser;
import com.finsight.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AuditService auditService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with this email already exists");
        }

        AppUser user = new AppUser();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(Role.USER);
        user.setStatus(UserStatus.ACTIVE);
        user.setPreferredCurrency("INR");
        userRepository.save(user);
        auditService.record(user, "USER_REGISTERED", "User", user.getId(), "New user registration");
        return token(user);
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(email, request.password())
        );
        AppUser user = userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> ApiException.notFound("User not found"));
        if (!user.isEnabled()) {
            throw ApiException.forbidden("This account is disabled");
        }
        auditService.record(user, "USER_LOGIN", "User", user.getId(), "Successful login");
        return token(user);
    }

    private AuthResponse token(AppUser user) {
        return new AuthResponse(
            jwtService.generate(user),
            jwtService.expiresInSeconds(),
            DtoMapper.user(user)
        );
    }
}
