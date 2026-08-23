package com.smartcareer.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartcareer.backend.entity.Student;

public interface StudentRepository extends JpaRepository<Student, Long> {
}