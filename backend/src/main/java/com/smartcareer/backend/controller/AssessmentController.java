package com.smartcareer.backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.entity.Assessment;
import com.smartcareer.backend.security.UserAuthorizationService;
import com.smartcareer.backend.service.AssessmentService;

@RestController
@RequestMapping("/api/assessments")
public class AssessmentController {

    private final AssessmentService assessmentService;
    private final UserAuthorizationService userAuthorizationService;

    public AssessmentController(
            AssessmentService assessmentService,
            UserAuthorizationService userAuthorizationService) {
        this.assessmentService = assessmentService;
        this.userAuthorizationService = userAuthorizationService;
    }

    @PostMapping("/{studentId}")
    public ResponseEntity<?> submitAssessment(
            @PathVariable Long studentId,
            @RequestParam int technicalScore,
            @RequestParam int interestScore,
            @RequestParam int problemSolvingScore,
            @RequestParam int communicationScore,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!userAuthorizationService.isOwnerOrAdmin(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only submit your own assessment."));
        }

        if (technicalScore < 0 || technicalScore > 100
                || interestScore < 0 || interestScore > 100
                || problemSolvingScore < 0 || problemSolvingScore > 100
                || communicationScore < 0 || communicationScore > 100) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Assessment scores must be integers between 0 and 100."));
        }

        Assessment assessment =
                assessmentService.submitAssessment(
                        studentId,
                        technicalScore,
                        interestScore,
                        problemSolvingScore,
                        communicationScore
                );

        return ResponseEntity.ok(assessment);
    }

    @GetMapping
    public ResponseEntity<?> getAllAssessments() {
        if (!userAuthorizationService.isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: Administrative privileges required."));
        }
        return ResponseEntity.ok(assessmentService.getAllAssessments());
    }

    @GetMapping("/{studentId}")
    public ResponseEntity<?> getAssessment(
            @PathVariable Long studentId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!userAuthorizationService.isOwnerOrAdmin(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only view your own assessment."));
        }

        Assessment assessment =
                assessmentService.getAssessment(studentId);

        if (assessment == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(assessment);
    }
}