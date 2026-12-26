package com.literacy.india.service;

import com.literacy.india.dto.Dtos.*;
import com.literacy.india.model.*;
import com.literacy.india.repository.*;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProgressService {

    private static final double PASS_PERCENT = 60.0;

    private final EnrollmentRepository enrollmentRepository;
    private final LessonRepository lessonRepository;
    private final LessonProgressRepository progressRepository;
    private final CourseService courseService;

    public ProgressService(EnrollmentRepository enrollmentRepository, LessonRepository lessonRepository,
            LessonProgressRepository progressRepository, CourseService courseService) {
        this.enrollmentRepository = enrollmentRepository;
        this.lessonRepository = lessonRepository;
        this.progressRepository = progressRepository;
        this.courseService = courseService;
    }

    @Transactional(readOnly = true)
    public List<EnrollmentDto> myEnrollments(User user) {
        return enrollmentRepository.findByUserOrderByEnrolledAtDesc(user).stream()
                .map(courseService::toEnrollmentDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProgressStatsDto myStats(User user) {
        List<Enrollment> enrollments = enrollmentRepository.findByUserOrderByEnrolledAtDesc(user);
        List<EnrollmentDto> courses = enrollments.stream().map(courseService::toEnrollmentDto).toList();
        int lessonsCompleted = enrollments.isEmpty() ? 0
                : (int) progressRepository.findByEnrollmentInAndCompletedTrue(enrollments).size();
        double averageScore = enrollments.stream()
                .flatMap(e -> progressRepository.findByEnrollment(e).stream())
                .map(LessonProgress::getBestQuizScore)
                .filter(score -> score != null)
                .mapToDouble(Double::doubleValue)
                .average()
                .orElse(0);
        return new ProgressStatsDto(courses.size(), lessonsCompleted, Math.round(averageScore * 10.0) / 10.0, courses);
    }

    @Transactional(readOnly = true)
    public LessonDto getLesson(User user, Long lessonId) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lesson not found"));
        requireEnrollment(user, lesson);
        return new LessonDto(lesson.getId(), lesson.getTitle(), lesson.getContent(), lesson.getDurationMinutes(),
                lesson.getPosition(), lesson.getQuiz() != null, lesson.getModule().getCourse().getSlug());
    }

    @Transactional
    public LessonCompleteDto completeLesson(User user, Long lessonId) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lesson not found"));
        Enrollment enrollment = requireEnrollment(user, lesson);
        LessonProgress progress = progressRepository.findByEnrollmentAndLesson(enrollment, lesson)
                .orElseGet(() -> new LessonProgress(enrollment, lesson));
        if (!progress.isCompleted()) {
            progress.setCompleted(true);
            progress.setCompletedAt(Instant.now());
            progressRepository.save(progress);
        }
        return toCompleteDto(enrollment, progress);
    }

    @Transactional(readOnly = true)
    public QuizDto getQuiz(User user, Long lessonId) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lesson not found"));
        requireEnrollment(user, lesson);
        Quiz quiz = lesson.getQuiz();
        if (quiz == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "This lesson has no quiz");
        }
        List<QuizQuestionDto> questions = quiz.getQuestions().stream()
                .map(q -> new QuizQuestionDto(q.getId(), q.getQuestionText(), q.getOptionA(), q.getOptionB(),
                        q.getOptionC(), q.getOptionD()))
                .toList();
        return new QuizDto(quiz.getId(), quiz.getTitle(), questions);
    }

    @Transactional
    public QuizResultDto submitQuiz(User user, Long lessonId, QuizSubmitRequest request) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lesson not found"));
        Enrollment enrollment = requireEnrollment(user, lesson);
        Quiz quiz = lesson.getQuiz();
        if (quiz == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "This lesson has no quiz");
        }

        int total = quiz.getQuestions().size();
        int score = 0;
        for (QuizQuestion question : quiz.getQuestions()) {
            int selected = request.answers().stream()
                    .filter(a -> a.questionId().equals(question.getId()))
                    .mapToInt(AnswerDto::selectedOption)
                    .findFirst()
                    .orElse(0);
            if (selected == question.getCorrectOption()) {
                score++;
            }
        }
        double percent = total == 0 ? 0 : Math.round(score * 1000.0 / total) / 10.0;
        boolean passed = percent >= PASS_PERCENT;

        LessonProgress progress = progressRepository.findByEnrollmentAndLesson(enrollment, lesson)
                .orElseGet(() -> new LessonProgress(enrollment, lesson));
        if (progress.getBestQuizScore() == null || percent > progress.getBestQuizScore()) {
            progress.setBestQuizScore(percent);
        }
        if (passed && !progress.isCompleted()) {
            progress.setCompleted(true);
            progress.setCompletedAt(Instant.now());
        }
        progressRepository.save(progress);
        return new QuizResultDto(score, total, percent, passed);
    }

    private Enrollment requireEnrollment(User user, Lesson lesson) {
        Course course = lesson.getModule().getCourse();
        return enrollmentRepository.findByUserAndCourse(user, course)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Enroll in this course before accessing its lessons"));
    }

    private LessonCompleteDto toCompleteDto(Enrollment enrollment, LessonProgress progress) {
        EnrollmentDto dto = courseService.toEnrollmentDto(enrollment);
        return new LessonCompleteDto(progress.isCompleted(), dto.completedLessons(), dto.totalLessons(),
                dto.progressPercent());
    }
}
