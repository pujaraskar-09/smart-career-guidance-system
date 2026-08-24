package com.smartcareer.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartcareer.backend.entity.Assessment;

public interface AssessmentRepository extends JpaRepository<Assessment, Long> {
}