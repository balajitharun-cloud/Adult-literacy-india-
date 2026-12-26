package com.literacy.india.repository;

import com.literacy.india.model.Enrollment;
import com.literacy.india.model.Lesson;
import com.literacy.india.model.LessonProgress;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LessonProgressRepository extends JpaRepository<LessonProgress, Long> {
    Optional<LessonProgress> findByEnrollmentAndLesson(Enrollment enrollment, Lesson lesson);

    List<LessonProgress> findByEnrollment(Enrollment enrollment);

    long countByEnrollmentAndCompletedTrue(Enrollment enrollment);

    List<LessonProgress> findByEnrollmentInAndCompletedTrue(List<Enrollment> enrollments);
}
