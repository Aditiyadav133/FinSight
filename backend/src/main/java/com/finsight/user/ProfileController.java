package com.finsight.user;

import com.finsight.common.dto.ApiModels.ChangePasswordRequest;
import com.finsight.common.dto.ApiModels.UpdateProfileRequest;
import com.finsight.common.dto.ApiModels.UserResponse;
import com.finsight.common.mapper.DtoMapper;
import com.finsight.security.CurrentUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/profile")
@RequiredArgsConstructor
public class ProfileController {
    private final CurrentUserService currentUserService;
    private final ProfileService profileService;

    @GetMapping
    public UserResponse getProfile() {
        return DtoMapper.user(currentUserService.get());
    }

    @PutMapping
    public UserResponse updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        return profileService.update(request);
    }

    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        profileService.changePassword(request);
    }
}
