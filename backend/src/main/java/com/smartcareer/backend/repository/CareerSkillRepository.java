package com.smartcareer.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.CareerSkill;
import com.smartcareer.backend.entity.Skill;

public interface CareerSkillRepository extends JpaRepository<CareerSkill, Long> {

    List<CareerSkill> findByCareer(Career career);

    List<CareerSkill> findByCareerId(Long careerId);

    List<CareerSkill> findBySkill(Skill skill);
}