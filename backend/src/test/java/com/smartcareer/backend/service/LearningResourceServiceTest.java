package com.smartcareer.backend.service;

import java.util.Collections;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.anyLong;
import org.mockito.Mockito;
import static org.mockito.Mockito.when;

import com.smartcareer.backend.dto.career.LearningResourceDto;
import com.smartcareer.backend.dto.career.SkillGapItemDto;
import com.smartcareer.backend.dto.career.SkillGapResponseDto;
import com.smartcareer.backend.repository.LearningResourceRepository;
import com.smartcareer.backend.repository.SkillRepository;

class LearningResourceServiceTest {

    private LearningResourceRepository resourceRepository;
    private SkillRepository skillRepository;
    private SkillGapService skillGapService;
    private LearningResourceService learningResourceService;

    @BeforeEach
    void setUp() {
        resourceRepository = Mockito.mock(LearningResourceRepository.class);
        skillRepository = Mockito.mock(SkillRepository.class);
        skillGapService = Mockito.mock(SkillGapService.class);

        when(resourceRepository.findAll()).thenReturn(Collections.emptyList());

        learningResourceService = new LearningResourceService(resourceRepository, skillRepository, skillGapService);
    }

    @Test
    @DisplayName("getAllResources should return curated resources covering all required subjects")
    void testGetAllResources_CuratedCatalogCompleteness() {
        List<LearningResourceDto> all = learningResourceService.getAllResources(null, null, null, null, null);

        assertNotNull(all);
        assertFalse(all.isEmpty(), "Should contain curated resources");
        assertTrue(all.size() >= 35, "Should have comprehensive verified curated resources");

        // Verify key subjects are present
        boolean hasWeb = all.stream().anyMatch(r -> "HTML, CSS, JavaScript & React".equals(r.getSubject()));
        boolean hasLanguages = all.stream().anyMatch(r -> "Python, Java, C & C++".equals(r.getSubject()));
        boolean hasDsa = all.stream().anyMatch(r -> "Data Structures & Algorithms".equals(r.getSubject()));
        boolean hasDataScience = all.stream().anyMatch(r -> "Data Science & AI".equals(r.getSubject()));
        boolean hasSql = all.stream().anyMatch(r -> "SQL & Databases".equals(r.getSubject()));
        boolean hasCloud = all.stream().anyMatch(r -> "Cloud Computing".equals(r.getSubject()));
        boolean hasDevOps = all.stream().anyMatch(r -> "DevOps".equals(r.getSubject()));
        boolean hasSecurity = all.stream().anyMatch(r -> "Cybersecurity & Networking".equals(r.getSubject()));

        assertTrue(hasWeb, "Must include HTML/CSS/JS/React");
        assertTrue(hasLanguages, "Must include Python/Java/C/C++");
        assertTrue(hasDsa, "Must include DSA");
        assertTrue(hasDataScience, "Must include Data Science / AI");
        assertTrue(hasSql, "Must include SQL & Databases");
        assertTrue(hasCloud, "Must include Cloud Computing");
        assertTrue(hasDevOps, "Must include DevOps");
        assertTrue(hasSecurity, "Must include Cybersecurity & Networking");
    }

    @Test
    @DisplayName("Filter resources by Subject works correctly")
    void testFilterBySubject() {
        List<LearningResourceDto> devops = learningResourceService.getAllResources(null, null, null, "DevOps", null);
        assertFalse(devops.isEmpty());
        for (LearningResourceDto r : devops) {
            assertEquals("DevOps", r.getSubject());
        }

        List<LearningResourceDto> cloud = learningResourceService.getAllResources(null, null, null, "Cloud Computing", null);
        assertFalse(cloud.isEmpty());
        for (LearningResourceDto r : cloud) {
            assertEquals("Cloud Computing", r.getSubject());
        }
    }

    @Test
    @DisplayName("Filter resources by Skill works correctly")
    void testFilterBySkill() {
        List<LearningResourceDto> dockerResources = learningResourceService.getAllResources(null, null, null, null, "Docker");
        assertFalse(dockerResources.isEmpty());
        assertTrue(dockerResources.stream().anyMatch(r -> "Docker".equalsIgnoreCase(r.getSkillName()) || r.getTitle().contains("Docker")));

        List<LearningResourceDto> reactResources = learningResourceService.getAllResources(null, null, null, null, "React");
        assertFalse(reactResources.isEmpty());
        assertTrue(reactResources.stream().anyMatch(r -> "React".equalsIgnoreCase(r.getSkillName()) || r.getTitle().contains("React")));
    }

    @Test
    @DisplayName("Every resource must have a valid URL, title, provider, and pricing label")
    void testResourceMetadataIntegrity() {
        List<LearningResourceDto> all = learningResourceService.getAllResources(null, null, null, null, null);
        for (LearningResourceDto r : all) {
            assertNotNull(r.getTitle(), "Resource title must not be null");
            assertNotNull(r.getUrl(), "Resource URL must not be null");
            assertTrue(r.getUrl().startsWith("https://"), "URL must be secure HTTPS: " + r.getUrl());
            assertNotNull(r.getProvider(), "Provider must not be null");
            assertNotNull(r.getDifficulty(), "Difficulty must not be null");
            assertNotNull(r.getPricing(), "Pricing must not be null for: " + r.getTitle());
            assertTrue(List.of("FREE", "FREEMIUM", "PAID").contains(r.getPricing()),
                    "Pricing must be FREE, FREEMIUM, or PAID: " + r.getPricing());
        }
    }

    @Test
    @DisplayName("Personalized resources maps student skill gap to matching learning resources")
    void testGetPersonalizedResources_SkillGapMatching() {
        SkillGapResponseDto mockGap = new SkillGapResponseDto();
        mockGap.setCareerId(1L);
        mockGap.setCareerTitle("Java Backend Developer");
        mockGap.setMissingSkills(List.of(
                new SkillGapItemDto(1L, "Docker", "TECHNICAL", "CORE", "Advanced", "Not Recorded", "Required", "NOT_RECORDED", "HIGH"),
                new SkillGapItemDto(2L, "Spring Boot", "TECHNICAL", "CORE", "Intermediate", "Not Recorded", "Required", "NOT_RECORDED", "HIGH")
        ));
        mockGap.setImproveSkills(List.of(
                new SkillGapItemDto(3L, "SQL", "TECHNICAL", "CORE", "Intermediate", "Beginner", "Required", "NEEDS_IMPROVEMENT", "MEDIUM")
        ));

        when(skillGapService.getDetailedSkillGap(10L, 1L)).thenReturn(mockGap);

        Map<String, List<LearningResourceDto>> personalized = learningResourceService.getPersonalizedResources(10L, 1L);

        assertNotNull(personalized);
        assertTrue(personalized.containsKey("gapBasedResources"));
        List<LearningResourceDto> gapResources = personalized.get("gapBasedResources");
        assertFalse(gapResources.isEmpty(), "Should contain gap-based resources");

        boolean hasDockerOrSpring = gapResources.stream().anyMatch(r ->
                "Docker".equalsIgnoreCase(r.getSkillName()) ||
                "Spring Boot".equalsIgnoreCase(r.getSkillName()) ||
                "SQL".equalsIgnoreCase(r.getSkillName())
        );
        assertTrue(hasDockerOrSpring, "Should recommend resources for Docker, Spring Boot, or SQL");
    }

    @Test
    @DisplayName("Verify the 4 canonical categories: Practice, YouTube, Courses, and Platforms")
    void testFourCategoriesCompleteness() {
        List<LearningResourceDto> practice = learningResourceService.getAllResources("PRACTICE", null, null, null, null);
        assertFalse(practice.isEmpty(), "Must contain practice resources");
        assertTrue(practice.stream().anyMatch(r -> r.getTitle().contains("LeetCode")), "Must include LeetCode");
        assertTrue(practice.stream().anyMatch(r -> r.getTitle().contains("HackerRank")), "Must include HackerRank");
        assertTrue(practice.stream().anyMatch(r -> r.getTitle().contains("GeeksforGeeks")), "Must include GeeksforGeeks practice");

        List<LearningResourceDto> youtube = learningResourceService.getAllResources("YOUTUBE", null, null, null, null);
        assertFalse(youtube.isEmpty(), "Must contain YouTube tutorials");
        assertTrue(youtube.stream().allMatch(r -> r.getUrl().contains("youtube.com")), "All YouTube items must have YouTube URLs");

        List<LearningResourceDto> courses = learningResourceService.getAllResources("COURSES", null, null, null, null);
        assertFalse(courses.isEmpty(), "Must contain Coursera courses");
        assertTrue(courses.stream().allMatch(r -> r.getUrl().contains("coursera.org")), "All Coursera items must have Coursera URLs");
        // Verify all Coursera courses have free audit pricing
        for (LearningResourceDto c : courses) {
            assertEquals("FREEMIUM", c.getPricing(), "Coursera courses must be labeled FREEMIUM for free audit: " + c.getTitle());
        }

        List<LearningResourceDto> platforms = learningResourceService.getAllResources("PLATFORMS", null, null, null, null);
        assertFalse(platforms.isEmpty(), "Must contain platform and documentation resources");
        assertTrue(platforms.stream().anyMatch(r -> r.getTitle().contains("W3Schools")), "Must include W3Schools");
        assertTrue(platforms.stream().anyMatch(r -> r.getTitle().contains("Official") || r.getTitle().contains("Docs") || r.getTitle().contains("Tutorial")), "Must include official docs");
    }
}
