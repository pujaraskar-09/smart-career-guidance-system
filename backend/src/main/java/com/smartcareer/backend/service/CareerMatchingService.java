package com.smartcareer.backend.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.CareerSkill;
import com.smartcareer.backend.entity.StudentSkill;
import com.smartcareer.backend.repository.CareerRepository;
import com.smartcareer.backend.repository.CareerSkillRepository;
import com.smartcareer.backend.repository.StudentSkillRepository;

@Service
public class CareerMatchingService {

    private final CareerRepository careerRepository;
    private final CareerSkillRepository careerSkillRepository;
    private final StudentSkillRepository studentSkillRepository;

    public CareerMatchingService(
            CareerRepository careerRepository,
            CareerSkillRepository careerSkillRepository,
            StudentSkillRepository studentSkillRepository) {

        this.careerRepository = careerRepository;
        this.careerSkillRepository = careerSkillRepository;
        this.studentSkillRepository = studentSkillRepository;
    }

    public List<String> getCareerMatches(Long studentId) {

        List<Career> careers = careerRepository.findAll();
        List<StudentSkill> studentSkills =
                studentSkillRepository.findAll();

        List<String> results = new ArrayList<>();

        for (Career career : careers) {

            List<CareerSkill> requiredSkills =
                    careerSkillRepository.findAll()
                            .stream()
                            .filter(cs -> cs.getCareer().getId().equals(career.getId()))
                            .toList();

            if (requiredSkills.isEmpty()) {
                continue;
            }

            int matchedSkills = 0;

            for (CareerSkill careerSkill : requiredSkills) {

                boolean studentHasSkill = studentSkills.stream()
                        .anyMatch(ss ->
                                ss.getStudent().getId().equals(studentId)
                                && ss.getSkill().getId()
                                   .equals(careerSkill.getSkill().getId()));

                if (studentHasSkill) {
                    matchedSkills++;
                }
            }

            double percentage =
                    ((double) matchedSkills / requiredSkills.size()) * 100;

            results.add(
                    career.getName() + " - "
                    + String.format("%.0f", percentage) + "% Match"
            );
        }

        return results;
    }
}