package com.smartcareer.backend.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.dto.StudentProfileResponse;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.security.UserAuthorizationService;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentRepository studentRepository;
    private final UserAuthorizationService userAuthorizationService;

    public StudentController(StudentRepository studentRepository,
                             UserAuthorizationService userAuthorizationService) {
        this.studentRepository = studentRepository;
        this.userAuthorizationService = userAuthorizationService;
    }

    /**
     * Admin-only listing of all students with password-free safe DTOs.
     */
    @GetMapping
    public ResponseEntity<?> getAllStudents() {
        if (!userAuthorizationService.isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: Administrative privileges required."));
        }

        List<StudentProfileResponse> students = studentRepository.findAll().stream()
                .map(StudentProfileResponse::new)
                .collect(Collectors.toList());

        return ResponseEntity.ok(students);
    }

    @GetMapping("/{id}/selected-career")
    public ResponseEntity<?> getSelectedCareer(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!userAuthorizationService.isOwnerOrAdmin(id, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only view your own target career."));
        }

        Student student = studentRepository.findById(id).orElse(null);
        if (student == null) {
            return ResponseEntity.notFound().build();
        }

        Map<String, Object> resp = new HashMap<>();
        resp.put("studentId", id);
        resp.put("selectedCareerId", student.getSelectedCareerId());
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}/selected-career/{careerId}")
    public ResponseEntity<?> updateSelectedCareer(
            @PathVariable Long id,
            @PathVariable Long careerId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!userAuthorizationService.isOwnerOrAdmin(id, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only update your own target career."));
        }

        Student student = studentRepository.findById(id).orElse(null);
        if (student == null) {
            return ResponseEntity.notFound().build();
        }

        student.setSelectedCareerId(careerId);
        studentRepository.save(student);

        Map<String, Object> resp = new HashMap<>();
        resp.put("success", true);
        resp.put("message", "Target career updated successfully");
        resp.put("studentId", id);
        resp.put("selectedCareerId", careerId);
        return ResponseEntity.ok(resp);
    }
}
