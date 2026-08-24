package com.smartcareer.backend.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.smartcareer.backend.entity.CareerSkill;
import com.smartcareer.backend.entity.StudentSkill;
import com.smartcareer.backend.repository.CareerSkillRepository;
import com.smartcareer.backend.repository.StudentSkillRepository;

@Service
public class SkillGapService {

    private final CareerSkillRepository careerSkillRepository;
    private final StudentSkillRepository studentSkillRepository;

    public SkillGapService(
            CareerSkillRepository careerSkillRepository,
            StudentSkillRepository studentSkillRepository) {

        this.careerSkillRepository = careerSkillRepository;
        this.studentSkillRepository = studentSkillRepository;
    }

    public List<String> getSkillGaps(Long studentId, Long careerId) {

        List<CareerSkill> requiredSkills =
                careerSkillRepository.findAll()
                        .stream()
                        .filter(cs -> cs.getCareer().getId().equals(careerId))
                        .toList();

        List<StudentSkill> studentSkills =
                studentSkillRepository.findAll()
                        .stream()
                        .filter(ss -> ss.getStudent().getId().equals(studentId))
                        .toList();

        List<String> gaps = new ArrayList<>();

        for (CareerSkill required : requiredSkills) {

            StudentSkill studentSkill = studentSkills.stream()
                    .filter(ss ->
                            ss.getSkill().getId()
                                    .equals(required.getSkill().getId()))
                    .findFirst()
                    .orElse(null);

            if (studentSkill == null) {

                gaps.add(
                        required.getSkill().getName()
                        + " - Missing"
                );

            } else if (studentSkill.getLevel().equalsIgnoreCase("Beginner")) {

                gaps.add(
                        required.getSkill().getName()
                        + " - Beginner"
                );
            }
        }

        return gaps;
    }
}