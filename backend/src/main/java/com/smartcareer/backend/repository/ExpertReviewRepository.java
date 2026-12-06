package com.smartcareer.backend.repository;

import com.smartcareer.backend.entity.ExpertReview;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExpertReviewRepository extends JpaRepository<ExpertReview, Long> {
    List<ExpertReview> findByStudentIdOrderByCreatedAtDesc(Long studentId);
}