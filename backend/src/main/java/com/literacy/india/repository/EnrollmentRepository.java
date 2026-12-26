package com.literacy.india.repository;

import com.literacy.india.model.Course;
import com.literacy.india.model.Enrollment;
import com.literacy.india.model.User;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByUserOrderByEnrolledAtDesc(User user);

    Optional<Enrollment> findByUserAndCourse(User user, Course course);

    long countByUser(User user);

    boolean existsByUserAndCourse(User user, Course course);
}
