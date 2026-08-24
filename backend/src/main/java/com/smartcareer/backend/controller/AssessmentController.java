package com.smartcareer.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.entity.Assessment;
import com.smartcareer.backend.repository.AssessmentRepository;

@RestController
@RequestMapping("/api/assessments")
@CrossOrigin(origins = "http://localhost:5173")
public class AssessmentController {

    private final AssessmentRepository repository;

    public AssessmentController(AssessmentRepository repository) {
        this.repository = repository;
    }

    // Get all assessments
    @GetMapping
    public List<Assessment> getAllAssessments() {
        return repository.findAll();
    }

    // Submit assessment
    @PostMapping
    public Assessment submitAssessment(@RequestBody Assessment assessment) {
        return repository.save(assessment);
    }
}