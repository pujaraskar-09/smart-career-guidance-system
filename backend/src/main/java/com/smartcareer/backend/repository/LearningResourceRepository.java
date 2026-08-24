package com.smartcareer.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartcareer.backend.entity.LearningResource;
import com.smartcareer.backend.entity.Skill;

public interface LearningResourceRepository
        extends JpaRepository<LearningResource, Long> {

    List<LearningResource> findBySkill(Skill skill);
}