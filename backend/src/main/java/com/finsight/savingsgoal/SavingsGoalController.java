package com.finsight.savingsgoal;

import com.finsight.common.dto.ApiModels.ContributionRequest;
import com.finsight.common.dto.ApiModels.SavingsGoalRequest;
import com.finsight.common.dto.ApiModels.SavingsGoalResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/savings-goals")
@RequiredArgsConstructor
public class SavingsGoalController {
    private final SavingsGoalService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SavingsGoalResponse create(@Valid @RequestBody SavingsGoalRequest request) {
        return service.create(request);
    }

    @GetMapping
    public List<SavingsGoalResponse> list() {
        return service.list();
    }

    @PutMapping("/{id}")
    public SavingsGoalResponse update(@PathVariable Long id, @Valid @RequestBody SavingsGoalRequest request) {
        return service.update(id, request);
    }

    @PostMapping("/{id}/contributions")
    public SavingsGoalResponse contribute(
        @PathVariable Long id,
        @Valid @RequestBody ContributionRequest request
    ) {
        return service.contribute(id, request);
    }

    @PostMapping("/{id}/archive")
    public SavingsGoalResponse archive(@PathVariable Long id) {
        return service.archive(id);
    }
}
