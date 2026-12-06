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

import com.smartcareer.backend.dto.career.SkillGapResponseDto;
import com.smartcareer.backend.security.UserAuthorizationService;
import com.smartcareer.backend.service.SkillGapService;

@RestController
@RequestMapping("/api/skill-gaps")
public class SkillGapController {

    private final SkillGapService service;
    private final UserAuthorizationService userAuthorizationService;

    public SkillGapController(SkillGapService service,
                              UserAuthorizationService userAuthorizationService) {
        this.service = service;
        this.userAuthorizationService = userAuthorizationService;
    }

    @GetMapping("/{studentId}/{careerId}")
    public ResponseEntity<?> getSkillGaps(
            @PathVariable Long studentId,
            @PathVariable Long careerId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!userAuthorizationService.isOwnerOrAdmin(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only view your own skill gaps."));
        }

        return ResponseEntity.ok(service.getSkillGaps(studentId, careerId));
    }

    @GetMapping("/{studentId}/{careerId}/detailed")
    public ResponseEntity<?> getDetailedSkillGap(
            @PathVariable Long studentId,
            @PathVariable Long careerId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!userAuthorizationService.isOwnerOrAdmin(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only view your own skill gaps."));
        }

        return ResponseEntity.ok(service.getDetailedSkillGap(studentId, careerId));
    }
}
