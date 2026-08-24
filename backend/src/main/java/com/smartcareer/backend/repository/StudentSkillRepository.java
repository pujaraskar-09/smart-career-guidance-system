package com.smartcareer.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartcareer.backend.entity.StudentSkill;

public interface StudentSkillRepository extends JpaRepository<StudentSkill, Long> {
}