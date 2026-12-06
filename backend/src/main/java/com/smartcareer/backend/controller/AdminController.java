package com.smartcareer.backend.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.repository.StudentRepository;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final StudentRepository studentRepository;

    public AdminController(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @GetMapping("/dashboard/summary")
    public ResponseEntity<?> getAdminSummary() {
        Map<String, Object> summary = new HashMap<>();
        summary.put("status", "ACTIVE");
        summary.put("role", "ADMIN");
        summary.put("totalStudents", studentRepository.count());
        summary.put("message", "Welcome to Admin Portal");
        return ResponseEntity.ok(summary);
    }
}
