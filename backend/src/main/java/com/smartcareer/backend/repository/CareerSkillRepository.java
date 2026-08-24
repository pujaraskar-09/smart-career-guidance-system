package com.smartcareer.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartcareer.backend.entity.CareerSkill;

public interface CareerSkillRepository extends JpaRepository<CareerSkill, Long> {
}