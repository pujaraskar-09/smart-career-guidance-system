package com.smartcareer.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.entity.CareerSkill;
import com.smartcareer.backend.repository.CareerSkillRepository;

@RestController
@RequestMapping("/api/career-skills")
@CrossOrigin(origins = "http://localhost:5173")
public class CareerSkillController {

    private final CareerSkillRepository repository;

    public CareerSkillController(CareerSkillRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<CareerSkill> getAllCareerSkills() {
        return repository.findAll();
    }

    @PostMapping
    public CareerSkill addCareerSkill(@RequestBody CareerSkill careerSkill) {
        return repository.save(careerSkill);
    }
}