package com.smartcareer.backend.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @GetMapping
    public Map<String, Object> getDashboard() {

        Map<String, Object> dashboard = new HashMap<>();

        dashboard.put("message", "Welcome to Smart Career Guidance System");
        dashboard.put("profileCompletion", 0);
        dashboard.put("careerRecommendations", 0);
        dashboard.put("personalityAssessment", "Not completed");
        dashboard.put("interviewGuidance", "Available");

        return dashboard;
    }
}