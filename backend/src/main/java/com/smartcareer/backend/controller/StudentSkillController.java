package com.smartcareer.backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.entity.StudentSkill;
import com.smartcareer.backend.repository.StudentSkillRepository;
import com.smartcareer.backend.security.UserAuthorizationService;

@RestController
@RequestMapping("/api/student-skills")
public class StudentSkillController {

    private final StudentSkillRepository repository;
    private final UserAuthorizationService userAuthorizationService;

    public StudentSkillController(StudentSkillRepository repository,
                                  UserAuthorizationService userAuthorizationService) {
        this.repository = repository;
        this.userAuthorizationService = userAuthorizationService;
    }

    // Get all student skills - Admin only
    @GetMapping
    public ResponseEntity<?> getAllStudentSkills() {
        if (!userAuthorizationService.isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: Administrative privileges required."));
        }
        return ResponseEntity.ok(repository.findAll());
    }

    // Get skills for a specific student - Owner or Admin
    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> getSkillsByStudentId(
            @PathVariable Long studentId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (!userAuthorizationService.isOwnerOrAdmin(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only view your own skills."));
        }
        return ResponseEntity.ok(repository.findByStudentId(studentId));
    }

    // Add student skill - Owner or Admin
    @PostMapping
    public ResponseEntity<?> addStudentSkill(
            @RequestBody StudentSkill studentSkill,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long targetStudentId = studentSkill != null && studentSkill.getStudent() != null
                ? studentSkill.getStudent().getId()
                : null;
        if (!userAuthorizationService.isOwnerOrAdmin(targetStudentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only modify your own skills."));
        }
        return ResponseEntity.ok(repository.save(studentSkill));
    }
}