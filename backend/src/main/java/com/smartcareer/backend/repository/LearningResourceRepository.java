package com.smartcareer.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartcareer.backend.entity.LearningResource;
import com.smartcareer.backend.entity.Skill;

public interface LearningResourceRepository
        extends JpaRepository<LearningResource, Long> {

    List<LearningResource> findBySkill(Skill skill);

    List<LearningResource> findByCareerId(Long careerId);

    List<LearningResource> findByScope(String scope);

    List<LearningResource> findBySkillIn(List<Skill> skills);

    List<LearningResource> findByCategoryIgnoreCase(String category);
}