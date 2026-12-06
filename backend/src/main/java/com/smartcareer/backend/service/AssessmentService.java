package com.smartcareer.backend.service;

import java.util.List;
import org.springframework.stereotype.Service;

import com.smartcareer.backend.entity.Assessment;
import com.smartcareer.backend.repository.AssessmentRepository;

@Service
public class AssessmentService {

    private final AssessmentRepository assessmentRepository;

    public AssessmentService(AssessmentRepository assessmentRepository) {
        this.assessmentRepository = assessmentRepository;
    }

    public Assessment submitAssessment(
            Long studentId,
            int technicalScore,
            int interestScore,
            int problemSolvingScore,
            int communicationScore) {

        int overallScore =
                (technicalScore
                + interestScore
                + problemSolvingScore
                + communicationScore) / 4;

        Assessment assessment =
                assessmentRepository.findByStudentId(studentId)
                        .orElse(new Assessment());

        assessment.setStudentId(studentId);
        assessment.setTechnicalScore(technicalScore);
        assessment.setInterestScore(interestScore);
        assessment.setProblemSolvingScore(problemSolvingScore);
        assessment.setCommunicationScore(communicationScore);
        assessment.setOverallScore(overallScore);

        return assessmentRepository.save(assessment);
    }

    public Assessment getAssessment(Long studentId) {

        return assessmentRepository.findByStudentId(studentId)
                .orElse(null);
    }

    public List<Assessment> getAllAssessments() {
        return assessmentRepository.findAll();
    }
}