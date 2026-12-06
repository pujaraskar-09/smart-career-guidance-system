package com.smartcareer.backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.dto.career.RoadmapStepDto;
import com.smartcareer.backend.security.UserAuthorizationService;
import com.smartcareer.backend.service.RoadmapService;

@RestController
@RequestMapping("/api/roadmap")
public class RoadmapController {

    private final RoadmapService roadmapService;
    private final UserAuthorizationService userAuthorizationService;

    public RoadmapController(RoadmapService roadmapService,
                             UserAuthorizationService userAuthorizationService) {
        this.roadmapService = roadmapService;
        this.userAuthorizationService = userAuthorizationService;
    }

    @GetMapping("/{studentId}/{careerId}")
    public ResponseEntity<?> getPersonalizedRoadmap(
            @PathVariable Long studentId,
            @PathVariable Long careerId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!userAuthorizationService.isOwnerOrAdmin(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only view your own personalized roadmap."));
        }

        return ResponseEntity.ok(roadmapService.getPersonalizedRoadmap(studentId, careerId));
    }
}
