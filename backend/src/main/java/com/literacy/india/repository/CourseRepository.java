package com.literacy.india.repository;

import com.literacy.india.model.Course;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByPublishedTrueOrderByCreatedAtDesc();

    Optional<Course> findBySlugAndPublishedTrue(String slug);

    Optional<Course> findBySlug(String slug);

    boolean existsBySlug(String slug);
}
