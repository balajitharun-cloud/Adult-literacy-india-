package com.literacy.india.controller;

import com.literacy.india.dto.Dtos.*;
import com.literacy.india.model.User;
import com.literacy.india.service.ProgressService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/lessons")
public class LessonController {

    private final ProgressService progressService;

    public LessonController(ProgressService progressService) {
        this.progressService = progressService;
    }

    @GetMapping("/{id}")
    public LessonDto get(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return progressService.getLesson(user, id);
    }

    @PostMapping("/{id}/complete")
    public LessonCompleteDto complete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return progressService.completeLesson(user, id);
    }

    @GetMapping("/{id}/quiz")
    public QuizDto quiz(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return progressService.getQuiz(user, id);
    }

    @PostMapping("/{id}/quiz/submit")
    public QuizResultDto submitQuiz(@AuthenticationPrincipal User user, @PathVariable Long id,
            @Valid @RequestBody QuizSubmitRequest request) {
        return progressService.submitQuiz(user, id, request);
    }
}
