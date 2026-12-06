package com.smartcareer.backend.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.CareerRepository;
import com.smartcareer.backend.repository.StudentRepository;

@Service
public class CareerRecommendationService {

    private final StudentRepository studentRepository;
    private final CareerRepository careerRepository;

    public CareerRecommendationService(
            StudentRepository studentRepository,
            CareerRepository careerRepository) {

        this.studentRepository = studentRepository;
        this.careerRepository = careerRepository;
    }

    public List<String> getRecommendations(Long studentId) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));

        String studentSkills =
                student.getSkills() == null
                        ? ""
                        : student.getSkills().toLowerCase();

        String studentInterests =
                student.getInterests() == null
                        ? ""
                        : student.getInterests().toLowerCase();

        List<String> recommendations = new ArrayList<>();

        for (Career career : careerRepository.findAll()) {

            int score = 0;

            String requiredSkills =
                    career.getRequiredSkills() == null
                            ? ""
                            : career.getRequiredSkills().toLowerCase();

            String requiredInterests =
                    career.getRequiredInterests() == null
                            ? ""
                            : career.getRequiredInterests().toLowerCase();

            for (String skill : requiredSkills.split(",")) {

                if (!skill.trim().isEmpty()
                        && studentSkills.contains(skill.trim())) {

                    score += 20;
                }
            }

            for (String interest : requiredInterests.split(",")) {

                if (!interest.trim().isEmpty()
                        && studentInterests.contains(interest.trim())) {

                    score += 20;
                }
            }

            if (score > 100) {
                score = 100;
            }

            recommendations.add(
                    career.getName()
                            + " - "
                            + score
                            + "% Match"
            );
        }

        return recommendations;
    }
}