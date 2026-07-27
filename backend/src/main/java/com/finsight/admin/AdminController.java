package com.finsight.admin;

import com.finsight.common.dto.ApiModels.AdminStats;
import com.finsight.common.dto.ApiModels.AdminUserResponse;
import com.finsight.common.dto.ApiModels.AuditResponse;
import com.finsight.common.dto.ApiModels.PageResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminController {
    private final AdminService service;

    @GetMapping("/users")
    public PageResponse<AdminUserResponse> users(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return service.users(page, size);
    }

    @PostMapping("/users/{id}/toggle-status")
    public AdminUserResponse toggleStatus(@PathVariable Long id) {
        return service.toggleStatus(id);
    }

    @GetMapping("/stats")
    public AdminStats stats() {
        return service.stats();
    }

    @GetMapping("/audit")
    public PageResponse<AuditResponse> audit(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return service.audit(page, size);
    }
}
