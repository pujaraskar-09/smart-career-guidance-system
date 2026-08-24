package com.smartcareer.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.service.SkillGapService;

@RestController
@RequestMapping("/api/skill-gaps")
@CrossOrigin(origins = "http://localhost:5173")
public class SkillGapController {

    private final SkillGapService service;

    public SkillGapController(SkillGapService service) {
        this.service = service;
    }

    @GetMapping("/{studentId}/{careerId}")
    public List<String> getSkillGaps(
            @PathVariable Long studentId,
            @PathVariable Long careerId) {

        return service.getSkillGaps(studentId, careerId);
    }
}