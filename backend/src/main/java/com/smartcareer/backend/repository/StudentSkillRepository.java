package com.smartcareer.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import com.smartcareer.backend.entity.StudentSkill;

public interface StudentSkillRepository extends JpaRepository<StudentSkill, Long> {

    List<StudentSkill> findByStudentId(Long studentId);

    Optional<StudentSkill> findByStudentIdAndSkillId(Long studentId, Long skillId);

    @Transactional
    void deleteByStudentId(Long studentId);

    @Transactional
    void deleteByStudentIdAndSkillId(Long studentId, Long skillId);
}
