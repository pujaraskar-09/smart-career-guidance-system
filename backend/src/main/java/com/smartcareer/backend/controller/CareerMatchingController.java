package com.smartcareer.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.service.CareerMatchingService;

@RestController
@RequestMapping("/api/career-matches")
@CrossOrigin(origins = "http://localhost:5173")
public class CareerMatchingController {

    private final CareerMatchingService service;

    public CareerMatchingController(CareerMatchingService service) {
        this.service = service;
    }

    @GetMapping("/{studentId}")
    public List<String> getCareerMatches(@PathVariable Long studentId) {
        return service.getCareerMatches(studentId);
    }
}