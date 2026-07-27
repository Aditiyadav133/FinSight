package com.finsight.security;

import com.finsight.exception.ApiException;
import com.finsight.user.AppUser;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class CurrentUserService {
    public AppUser get() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof AppUser user)) {
            throw new ApiException(org.springframework.http.HttpStatus.UNAUTHORIZED, "Authentication is required");
        }
        return user;
    }

    public Long id() {
        return get().getId();
    }
}
