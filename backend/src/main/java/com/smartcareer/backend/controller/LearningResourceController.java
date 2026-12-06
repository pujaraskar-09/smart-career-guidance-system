package com.smartcareer.backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.dto.career.LearningResourceDto;
import com.smartcareer.backend.entity.LearningResource;
import com.smartcareer.backend.entity.Skill;
import com.smartcareer.backend.repository.LearningResourceRepository;
import com.smartcareer.backend.repository.SkillRepository;
import com.smartcareer.backend.security.UserAuthorizationService;
import com.smartcareer.backend.service.LearningResourceService;

@RestController
@RequestMapping("/api/resources")
public class LearningResourceController {

    private final LearningResourceRepository resourceRepository;
    private final SkillRepository skillRepository;
    private final LearningResourceService learningResourceService;
    private final UserAuthorizationService userAuthorizationService;

    public LearningResourceController(
            LearningResourceRepository resourceRepository,
            SkillRepository skillRepository,
            LearningResourceService learningResourceService,
            UserAuthorizationService userAuthorizationService) {

        this.resourceRepository = resourceRepository;
        this.skillRepository = skillRepository;
        this.learningResourceService = learningResourceService;
        this.userAuthorizationService = userAuthorizationService;
    }

    // Get all learning resources with optional filtering
    @GetMapping
    public List<LearningResourceDto> getAllResources(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String subject,
            @RequestParam(required = false) String skill) {
        return learningResourceService.getAllResources(category, difficulty, type, subject, skill);
    }

    // Get personalized resources for student & career - Owner or Admin only
    @GetMapping("/personalized/{studentId}/{careerId}")
    public ResponseEntity<?> getPersonalizedResources(
            @PathVariable Long studentId,
            @PathVariable Long careerId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!userAuthorizationService.isOwnerOrAdmin(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only view your own personalized resources."));
        }

        return ResponseEntity.ok(learningResourceService.getPersonalizedResources(studentId, careerId));
    }

    // Get one learning resource
    @GetMapping("/{id}")
    public LearningResource getResourceById(@PathVariable Long id) {
        return resourceRepository.findById(id).orElse(null);
    }

    // Get resources for a particular skill
    @GetMapping("/skill/{skillId}")
    public List<LearningResource> getResourcesBySkill(@PathVariable Long skillId) {
        Skill skill = skillRepository.findById(skillId).orElse(null);
        if (skill == null) {
            return null;
        }
        return resourceRepository.findBySkill(skill);
    }

    // Add resource under a skill - Admin only
    @PostMapping("/skill/{skillId}")
    public ResponseEntity<?> addResource(
            @PathVariable Long skillId,
            @RequestBody LearningResource resource) {

        if (!userAuthorizationService.isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: Administrative privileges required."));
        }

        Skill skill = skillRepository.findById(skillId).orElse(null);
        if (skill == null) {
            return ResponseEntity.notFound().build();
        }

        resource.setSkill(skill);
        return ResponseEntity.ok(resourceRepository.save(resource));
    }

    // Update resource - Admin only
    @PutMapping("/{id}")
    public ResponseEntity<?> updateResource(
            @PathVariable Long id,
            @RequestBody LearningResource updatedResource) {

        if (!userAuthorizationService.isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: Administrative privileges required."));
        }

        LearningResource resource = resourceRepository.findById(id).orElse(null);
        if (resource == null) {
            return ResponseEntity.notFound().build();
        }

        resource.setTitle(updatedResource.getTitle());
        resource.setType(updatedResource.getType());
        resource.setUrl(updatedResource.getUrl());
        resource.setDescription(updatedResource.getDescription());

        return ResponseEntity.ok(resourceRepository.save(resource));
    }

    // Delete resource - Admin only
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteResource(@PathVariable Long id) {
        if (!userAuthorizationService.isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: Administrative privileges required."));
        }
        resourceRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Learning resource deleted successfully"));
    }
}
