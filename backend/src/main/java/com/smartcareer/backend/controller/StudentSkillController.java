package com.smartcareer.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.entity.StudentSkill;
import com.smartcareer.backend.repository.StudentSkillRepository;

@RestController
@RequestMapping("/api/student-skills")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentSkillController {

    private final StudentSkillRepository repository;

    public StudentSkillController(StudentSkillRepository repository) {
        this.repository = repository;
    }

    // Get all student skills
    @GetMapping
    public List<StudentSkill> getAllStudentSkills() {
        return repository.findAll();
    }

    // Add student skill
    @PostMapping
    public StudentSkill addStudentSkill(@RequestBody StudentSkill studentSkill) {
        return repository.save(studentSkill);
    }
}