package com.literacy.india.controller;

import com.literacy.india.dto.Dtos.*;
import com.literacy.india.model.User;
import com.literacy.india.service.ProgressService;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/me")
public class LearnerController {

    private final ProgressService progressService;

    public LearnerController(ProgressService progressService) {
        this.progressService = progressService;
    }

    @GetMapping("/enrollments")
    public List<EnrollmentDto> enrollments(@AuthenticationPrincipal User user) {
        return progressService.myEnrollments(user);
    }

    @GetMapping("/progress")
    public ProgressStatsDto progress(@AuthenticationPrincipal User user) {
        return progressService.myStats(user);
    }
}
