package com.smartcareer.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartcareer.backend.entity.Skill;

public interface SkillRepository extends JpaRepository<Skill, Long> {
}