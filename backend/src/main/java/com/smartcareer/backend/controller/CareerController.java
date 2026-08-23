package com.smartcareer.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CareerController {

    @GetMapping("/api/career/recommendation")
    public String getCareerRecommendation(@RequestParam String interest) {

        if (interest.equalsIgnoreCase("java")) {
            return "Recommended Career: Java Developer";
        }

        if (interest.equalsIgnoreCase("web development")) {
            return "Recommended Career: Full Stack Developer";
        }

        if (interest.equalsIgnoreCase("data science")) {
            return "Recommended Career: Data Scientist";
        }

        if (interest.equalsIgnoreCase("python")) {
            return "Recommended Career: Python Developer";
        }

        if (interest.equalsIgnoreCase("networking")) {
            return "Recommended Career: Network Engineer";
        }

        if (interest.equalsIgnoreCase("design")) {
            return "Recommended Career: UI/UX Designer";
        }

        return "Recommended Career: Explore Software Development and Technology Careers";
    }
}
