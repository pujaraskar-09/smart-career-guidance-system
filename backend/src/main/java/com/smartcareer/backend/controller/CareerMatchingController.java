package com.smartcareer.backend.controller;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.dto.career.CareerMatchResponseDto;
import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.CareerSkill;
import com.smartcareer.backend.entity.StudentSkill;
import com.smartcareer.backend.repository.CareerRepository;
import com.smartcareer.backend.repository.CareerSkillRepository;
import com.smartcareer.backend.repository.StudentSkillRepository;
import com.smartcareer.backend.security.UserAuthorizationService;
import com.smartcareer.backend.service.CareerMatchingService;

@RestController
@RequestMapping("/api/career-matches")
public class CareerMatchingController {

    private final CareerMatchingService service;
    private final CareerRepository careerRepository;
    private final CareerSkillRepository careerSkillRepository;
    private final StudentSkillRepository studentSkillRepository;
    private final UserAuthorizationService userAuthorizationService;

    public CareerMatchingController(
            CareerMatchingService service,
            CareerRepository careerRepository,
            CareerSkillRepository careerSkillRepository,
            StudentSkillRepository studentSkillRepository,
            UserAuthorizationService userAuthorizationService) {

        this.service = service;
        this.careerRepository = careerRepository;
        this.careerSkillRepository = careerSkillRepository;
        this.studentSkillRepository = studentSkillRepository;
        this.userAuthorizationService = userAuthorizationService;
    }

    @GetMapping("/{studentId}")
    public ResponseEntity<?> getCareerMatches(
            @PathVariable Long studentId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (!userAuthorizationService.isOwnerOrAdmin(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only view your own career matches."));
        }
        return ResponseEntity.ok(service.getCareerMatches(studentId));
    }

    @GetMapping("/{studentId}/detailed")
    public ResponseEntity<?> getDetailedCareerMatches(
            @PathVariable Long studentId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (!userAuthorizationService.isOwnerOrAdmin(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only view your own career matches."));
        }
        return ResponseEntity.ok(service.getDetailedCareerMatches(studentId));
    }

    @GetMapping("/details/{careerId}/student/{studentId}")
    public ResponseEntity<?> getCareerDetails(
            @PathVariable Long careerId,
            @PathVariable Long studentId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!userAuthorizationService.isOwnerOrAdmin(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only view your own career details."));
        }

        Career career = careerRepository.findById(careerId).orElse(null);
        if (career == null) {
            return ResponseEntity.notFound().build();
        }

        List<CareerSkill> careerSkills = careerSkillRepository.findByCareerId(careerId);

        List<StudentSkill> studentSkills = studentSkillRepository.findAll()
                .stream()
                .filter(ss -> ss.getStudent() != null && ss.getStudent().getId().equals(studentId))
                .toList();

        List<String> matchedSkills = new ArrayList<>();
        List<String> missingSkills = new ArrayList<>();

        for (CareerSkill careerSkill : careerSkills) {
            if (careerSkill.getSkill() == null) continue;
            String skillName = careerSkill.getSkill().getName();

            boolean hasSkill = studentSkills.stream()
                    .anyMatch(ss -> ss.getSkill() != null && ss.getSkill().getId().equals(careerSkill.getSkill().getId()));

            if (hasSkill) {
                matchedSkills.add(skillName);
            } else {
                missingSkills.add(skillName);
            }
        }

        return ResponseEntity.ok(new CareerDetails(
                career.getId(),
                career.getTitle(),
                matchedSkills,
                missingSkills
        ));
    }

    public static class CareerDetails {
        private Long id;
        private String name;
        private List<String> matchedSkills;
        private List<String> missingSkills;

        public CareerDetails(
                Long id,
                String name,
                List<String> matchedSkills,
                List<String> missingSkills) {

            this.id = id;
            this.name = name;
            this.matchedSkills = matchedSkills;
            this.missingSkills = missingSkills;
        }

        public Long getId() {
            return id;
        }

        public String getName() {
            return name;
        }

        public List<String> getMatchedSkills() {
            return matchedSkills;
        }

        public List<String> getMissingSkills() {
            return missingSkills;
        }
    }
}
