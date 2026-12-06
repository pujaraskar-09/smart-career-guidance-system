package com.smartcareer.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.entity.CareerSkill;
import com.smartcareer.backend.repository.CareerSkillRepository;

@RestController
@RequestMapping("/api/career-skills")
public class CareerSkillController {

    private final CareerSkillRepository careerSkillRepository;

    public CareerSkillController(
            CareerSkillRepository careerSkillRepository) {

        this.careerSkillRepository = careerSkillRepository;
    }

    @GetMapping
    public List<CareerSkill> getAllCareerSkills() {

        return careerSkillRepository.findAll();
    }
}