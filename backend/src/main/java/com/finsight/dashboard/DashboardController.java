package com.finsight.dashboard;

import com.finsight.common.dto.ApiModels.DashboardResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class DashboardController {
    private final DashboardService service;

    @GetMapping
    public DashboardResponse get(
        @RequestParam(defaultValue = "0") int month,
        @RequestParam(defaultValue = "0") int year
    ) {
        LocalDate today = LocalDate.now();
        return service.get(month == 0 ? today.getMonthValue() : month, year == 0 ? today.getYear() : year);
    }
}
