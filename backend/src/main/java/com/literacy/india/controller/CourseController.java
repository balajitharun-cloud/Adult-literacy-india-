package com.literacy.india.controller;

import com.literacy.india.dto.Dtos.*;
import com.literacy.india.model.User;
import com.literacy.india.service.CourseService;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @GetMapping
    public List<CourseSummaryDto> list() {
        return courseService.listPublished();
    }

    @GetMapping("/{slug}")
    public CourseDto get(@PathVariable String slug) {
        return courseService.getBySlug(slug);
    }

    @PostMapping("/{slug}/enroll")
    public EnrollmentDto enroll(@AuthenticationPrincipal User user, @PathVariable String slug) {
        return courseService.enroll(user, slug);
    }
}
