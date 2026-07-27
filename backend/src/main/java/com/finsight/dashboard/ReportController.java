package com.finsight.dashboard;

import com.finsight.common.dto.ApiModels.ReportResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
public class ReportController {
    private final ReportService service;

    @GetMapping("/summary")
    public ReportResponse summary(
        @RequestParam LocalDate from,
        @RequestParam LocalDate to
    ) {
        return service.get(from, to);
    }
}
