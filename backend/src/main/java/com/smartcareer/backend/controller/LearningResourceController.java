package com.smartcareer.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.entity.LearningResource;
import com.smartcareer.backend.entity.Skill;
import com.smartcareer.backend.repository.LearningResourceRepository;
import com.smartcareer.backend.repository.SkillRepository;

@RestController
@RequestMapping("/api/resources")
@CrossOrigin(origins = "http://localhost:5173")
public class LearningResourceController {

    private final LearningResourceRepository resourceRepository;
    private final SkillRepository skillRepository;

    public LearningResourceController(
            LearningResourceRepository resourceRepository,
            SkillRepository skillRepository) {

        this.resourceRepository = resourceRepository;
        this.skillRepository = skillRepository;
    }

    // Get all learning resources
    @GetMapping
    public List<LearningResource> getAllResources() {

        return resourceRepository.findAll();
    }

    // Get one learning resource
    @GetMapping("/{id}")
    public LearningResource getResourceById(
            @PathVariable Long id) {

        return resourceRepository.findById(id).orElse(null);
    }

    // Get resources for a particular skill
    @GetMapping("/skill/{skillId}")
    public List<LearningResource> getResourcesBySkill(
            @PathVariable Long skillId) {

        Skill skill = skillRepository.findById(skillId).orElse(null);

        if (skill == null) {
            return List.of();
        }

        return resourceRepository.findBySkill(skill);
    }

    // Add resource to a skill
    @PostMapping("/skill/{skillId}")
    public LearningResource addResource(
            @PathVariable Long skillId,
            @RequestBody LearningResource resource) {

        Skill skill = skillRepository.findById(skillId).orElse(null);

        if (skill == null) {
            return null;
        }

        resource.setSkill(skill);

        return resourceRepository.save(resource);
    }

    // Update resource
    @PutMapping("/{id}")
    public LearningResource updateResource(
            @PathVariable Long id,
            @RequestBody LearningResource updatedResource) {

        LearningResource resource =
                resourceRepository.findById(id).orElse(null);

        if (resource == null) {
            return null;
        }

        resource.setTitle(updatedResource.getTitle());
        resource.setType(updatedResource.getType());
        resource.setUrl(updatedResource.getUrl());
        resource.setDescription(updatedResource.getDescription());

        return resourceRepository.save(resource);
    }

    // Delete resource
    @DeleteMapping("/{id}")
    public String deleteResource(
            @PathVariable Long id) {

        resourceRepository.deleteById(id);

        return "Learning resource deleted successfully";
    }
}