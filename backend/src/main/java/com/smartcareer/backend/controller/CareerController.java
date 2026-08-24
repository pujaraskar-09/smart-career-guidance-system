package com.smartcareer.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.repository.CareerRepository;

@RestController
@RequestMapping("/api/careers")
@CrossOrigin(origins = "http://localhost:5173")
public class CareerController {

    private final CareerRepository repository;

    public CareerController(CareerRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Career> getAllCareers() {
        return repository.findAll();
    }

    @PostMapping
    public Career addCareer(@RequestBody Career career) {
        return repository.save(career);
    }
}