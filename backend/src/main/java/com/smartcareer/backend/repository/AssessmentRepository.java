package com.smartcareer.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartcareer.backend.entity.Assessment;

public interface AssessmentRepository
        extends JpaRepository<Assessment, Long> {

    Optional<Assessment> findByStudentId(Long studentId);
}