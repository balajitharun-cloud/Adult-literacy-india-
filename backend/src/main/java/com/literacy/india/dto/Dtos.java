package com.literacy.india.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

public final class Dtos {

    private Dtos() {
    }

    public record RegisterRequest(
            @NotBlank String name,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, message = "Password must be at least 8 characters") String password) {
    }

    public record LoginRequest(@NotBlank String email, @NotBlank String password) {
    }

    public record UserDto(Long id, String name, String email, String role) {
    }

    public record AuthResponse(String token, UserDto user) {
    }

    public record CourseSummaryDto(Long id, String title, String slug, String description, String category,
            String difficulty, int lessonCount) {
    }

    public record LessonDto(Long id, String title, String content, Integer durationMinutes, Integer position,
            boolean hasQuiz, String courseSlug) {
    }

    public record ModuleDto(Long id, String title, Integer position, List<LessonDto> lessons) {
    }

    public record CourseDto(Long id, String title, String slug, String description, String category, String difficulty,
            List<ModuleDto> modules) {
    }

    public record EnrollmentDto(Long courseId, String courseTitle, String slug, String category, int totalLessons,
            int completedLessons, double progressPercent) {
    }

    public record LessonCompleteDto(boolean completed, int completedLessons, int totalLessons,
            double progressPercent) {
    }

    public record QuizQuestionDto(Long id, String questionText, String optionA, String optionB, String optionC,
            String optionD) {
    }

    public record QuizDto(Long id, String title, List<QuizQuestionDto> questions) {
    }

    public record AnswerDto(Long questionId, int selectedOption) {
    }

    public record QuizSubmitRequest(@NotEmpty List<AnswerDto> answers) {
    }

    public record QuizResultDto(int score, int total, double percent, boolean passed) {
    }

    public record ProgressStatsDto(int enrollments, int lessonsCompleted, double averageQuizScore,
            List<EnrollmentDto> courses) {
    }

    public record AdminQuestionRequest(
            @NotBlank String questionText,
            @NotBlank String optionA,
            @NotBlank String optionB,
            @NotBlank String optionC,
            @NotBlank String optionD,
            int correctOption) {
    }

    public record AdminQuizRequest(@NotBlank String title, @NotEmpty List<AdminQuestionRequest> questions) {
    }

    public record AdminLessonRequest(@NotBlank String title, @NotBlank String content, Integer durationMinutes,
            AdminQuizRequest quiz) {
    }

    public record AdminModuleRequest(@NotBlank String title, @NotEmpty List<AdminLessonRequest> lessons) {
    }

    public record AdminCourseRequest(
            @NotBlank String title,
            @NotBlank String description,
            String category,
            String difficulty,
            @NotEmpty List<AdminModuleRequest> modules) {
    }
}
