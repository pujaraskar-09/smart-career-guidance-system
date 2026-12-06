package com.smartcareer.backend.service.ai;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.smartcareer.backend.dto.career.CareerMatchResponseDto;
import com.smartcareer.backend.dto.career.LearningResourceDto;
import com.smartcareer.backend.dto.career.RoadmapStepDto;
import com.smartcareer.backend.dto.career.SkillGapResponseDto;
import com.smartcareer.backend.entity.Assessment;
import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.AssessmentRepository;
import com.smartcareer.backend.repository.CareerRepository;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.service.CareerMatchingService;
import com.smartcareer.backend.service.LearningResourceService;
import com.smartcareer.backend.service.RoadmapService;
import com.smartcareer.backend.service.SkillGapService;

@Service
public class AiContextService {

    private final StudentRepository studentRepository;
    private final AssessmentRepository assessmentRepository;
    private final CareerRepository careerRepository;
    private final CareerMatchingService careerMatchingService;
    private final SkillGapService skillGapService;
    private final LearningResourceService learningResourceService;
    private final RoadmapService roadmapService;

    public AiContextService(
            StudentRepository studentRepository,
            AssessmentRepository assessmentRepository,
            CareerRepository careerRepository,
            CareerMatchingService careerMatchingService,
            SkillGapService skillGapService,
            LearningResourceService learningResourceService,
            RoadmapService roadmapService) {
        this.studentRepository = studentRepository;
        this.assessmentRepository = assessmentRepository;
        this.careerRepository = careerRepository;
        this.careerMatchingService = careerMatchingService;
        this.skillGapService = skillGapService;
        this.learningResourceService = learningResourceService;
        this.roadmapService = roadmapService;
    }

    public StudentCareerContext buildContext(Long studentId, Long overrideCareerId) {
        StudentCareerContext ctx = new StudentCareerContext();
        if (studentId == null) {
            return ctx;
        }

        Student student = studentRepository.findById(studentId).orElse(null);
        ctx.setStudent(student);

        Optional<Assessment> assessmentOpt = assessmentRepository.findByStudentId(studentId);
        assessmentOpt.ifPresent(ctx::setAssessment);

        // Career recommendations
        List<CareerMatchResponseDto> recs = careerMatchingService.getDetailedCareerMatches(studentId);
        ctx.setRecommendations(recs);

        // Target career
        Long targetCareerId = overrideCareerId;
        if (targetCareerId == null && student != null && student.getSelectedCareerId() != null) {
            targetCareerId = student.getSelectedCareerId();
        }
        if (targetCareerId == null && !recs.isEmpty()) {
            targetCareerId = recs.get(0).getCareerId();
        }

        if (targetCareerId != null) {
            Career targetCareer = careerRepository.findById(targetCareerId).orElse(null);
            ctx.setTargetCareer(targetCareer);

            // Skill gap
            SkillGapResponseDto gap = skillGapService.getDetailedSkillGap(studentId, targetCareerId);
            ctx.setSkillGap(gap);

            // Resources
            Map<String, List<LearningResourceDto>> resMap = learningResourceService.getPersonalizedResources(studentId, targetCareerId);
            List<LearningResourceDto> resList = new ArrayList<>();
            if (resMap != null) {
                resMap.values().forEach(resList::addAll);
            }
            ctx.setResources(resList);

            // Roadmap
            List<RoadmapStepDto> roadmap = roadmapService.getPersonalizedRoadmap(studentId, targetCareerId);
            ctx.setRoadmap(roadmap);
        }

        return ctx;
    }
}
