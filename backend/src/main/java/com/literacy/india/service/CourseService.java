package com.literacy.india.service;

import com.literacy.india.dto.Dtos.*;
import com.literacy.india.model.*;
import com.literacy.india.repository.CourseRepository;
import com.literacy.india.repository.EnrollmentRepository;
import com.literacy.india.repository.LessonProgressRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final LessonProgressRepository progressRepository;

    public CourseService(CourseRepository courseRepository, EnrollmentRepository enrollmentRepository,
            LessonProgressRepository progressRepository) {
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.progressRepository = progressRepository;
    }

    @Transactional(readOnly = true)
    public List<CourseSummaryDto> listPublished() {
        return courseRepository.findByPublishedTrueOrderByCreatedAtDesc().stream()
                .map(this::toSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public CourseDto getBySlug(String slug) {
        Course course = courseRepository.findBySlugAndPublishedTrue(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found"));
        return toDetail(course);
    }

    @Transactional
    public EnrollmentDto enroll(User user, String slug) {
        Course course = courseRepository.findBySlugAndPublishedTrue(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found"));
        Enrollment enrollment = enrollmentRepository.findByUserAndCourse(user, course)
                .orElseGet(() -> enrollmentRepository.save(new Enrollment(user, course)));
        return toEnrollmentDto(enrollment);
    }

    @Transactional
    public CourseDto createForAdmin(AdminCourseRequest request) {
        Course course = new Course();
        course.setTitle(request.title().trim());
        course.setDescription(request.description().trim());
        course.setCategory(request.category());
        course.setDifficulty(request.difficulty());
        course.setSlug(uniqueSlug(request.title()));

        int modulePos = 1;
        for (AdminModuleRequest moduleRequest : request.modules()) {
            CourseModule module = new CourseModule(moduleRequest.title().trim(), modulePos++);
            int lessonPos = 1;
            for (AdminLessonRequest lessonRequest : moduleRequest.lessons()) {
                Lesson lesson = new Lesson(lessonRequest.title().trim(), lessonRequest.content().trim(),
                        lessonRequest.durationMinutes() != null ? lessonRequest.durationMinutes() : 10, lessonPos++);
                module.addLesson(lesson);
                if (lessonRequest.quiz() != null && !lessonRequest.quiz().questions().isEmpty()) {
                    Quiz quiz = new Quiz(lessonRequest.quiz().title().trim(), lesson);
                    for (AdminQuestionRequest questionRequest : lessonRequest.quiz().questions()) {
                        if (questionRequest.correctOption() < 1 || questionRequest.correctOption() > 4) {
                            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                    "correctOption must be between 1 and 4");
                        }
                        quiz.addQuestion(new QuizQuestion(questionRequest.questionText().trim(),
                                questionRequest.optionA().trim(), questionRequest.optionB().trim(),
                                questionRequest.optionC().trim(), questionRequest.optionD().trim(),
                                questionRequest.correctOption()));
                    }
                    lesson.setQuiz(quiz);
                }
            }
            course.addModule(module);
        }
        return toDetail(courseRepository.save(course));
    }

    @Transactional(readOnly = true)
    public List<CourseSummaryDto> listAllForAdmin() {
        return courseRepository.findAll().stream().map(this::toSummary).toList();
    }

    private String uniqueSlug(String title) {
        String base = title.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (base.isEmpty()) {
            base = "course";
        }
        String slug = base;
        int suffix = 2;
        while (courseRepository.existsBySlug(slug)) {
            slug = base + "-" + suffix++;
        }
        return slug;
    }

    private CourseSummaryDto toSummary(Course course) {
        int lessonCount = course.getModules().stream().mapToInt(m -> m.getLessons().size()).sum();
        return new CourseSummaryDto(course.getId(), course.getTitle(), course.getSlug(), course.getDescription(),
                course.getCategory(), course.getDifficulty(), lessonCount);
    }

    private CourseDto toDetail(Course course) {
        List<ModuleDto> modules = course.getModules().stream().map(module -> new ModuleDto(
                module.getId(),
                module.getTitle(),
                module.getPosition(),
                module.getLessons().stream()
                        .map(lesson -> new LessonDto(lesson.getId(), lesson.getTitle(), lesson.getContent(),
                                lesson.getDurationMinutes(), lesson.getPosition(), lesson.getQuiz() != null,
                                course.getSlug()))
                        .toList())).toList();
        return new CourseDto(course.getId(), course.getTitle(), course.getSlug(), course.getDescription(),
                course.getCategory(), course.getDifficulty(), modules);
    }

    public EnrollmentDto toEnrollmentDto(Enrollment enrollment) {
        Course course = enrollment.getCourse();
        int totalLessons = course.getModules().stream().mapToInt(m -> m.getLessons().size()).sum();
        int completedLessons = (int) progressRepository.findByEnrollment(enrollment).stream()
                .filter(LessonProgress::isCompleted).count();
        double percent = totalLessons == 0 ? 0 : Math.round(completedLessons * 1000.0 / totalLessons) / 10.0;
        return new EnrollmentDto(course.getId(), course.getTitle(), course.getSlug(), course.getCategory(),
                totalLessons, completedLessons, percent);
    }
}
