package com.smartcareer.backend.controller;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.StudentRepository;

@RestController
@RequestMapping("/api/career")
@CrossOrigin(origins = "http://localhost:5173")
public class CareerRecommendationController {

    private final StudentRepository studentRepository;

    public CareerRecommendationController(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @GetMapping("/recommendation/{id}")
    public String getRecommendation(@PathVariable Long id) {

        Student student = studentRepository.findById(id).orElse(null);

        if (student == null) {
            return "Student not found";
        }

        String interests = student.getInterests().toLowerCase();

        if (interests.contains("java")) {
            return "Recommended Career: Java Developer";
        }

        if (interests.contains("web")) {
            return "Recommended Career: Full Stack Developer";
        }

        if (interests.contains("python")) {
            return "Recommended Career: Python Developer";
        }

        if (interests.contains("data")) {
            return "Recommended Career: Data Scientist";
        }

        if (interests.contains("network")) {
            return "Recommended Career: Network Engineer";
        }

        if (interests.contains("design")) {
            return "Recommended Career: UI/UX Designer";
        }

        return "Recommended Career: Software Developer";
    }
}
