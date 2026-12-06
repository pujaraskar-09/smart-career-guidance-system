package com.smartcareer.backend.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.smartcareer.backend.dto.career.CareerDetailDto;
import com.smartcareer.backend.dto.career.CareerSkillItemDto;
import com.smartcareer.backend.dto.career.LearningResourceDto;
import com.smartcareer.backend.dto.career.RoadmapStepDto;
import com.smartcareer.backend.dto.career.SkillGapItemDto;
import com.smartcareer.backend.dto.career.SkillGapResponseDto;

@Service
public class RoadmapService {

    private final CareerService careerService;
    private final SkillGapService skillGapService;
    private final LearningResourceService learningResourceService;

    public RoadmapService(
            CareerService careerService,
            SkillGapService skillGapService,
            LearningResourceService learningResourceService) {
        this.careerService = careerService;
        this.skillGapService = skillGapService;
        this.learningResourceService = learningResourceService;
    }

    public List<RoadmapStepDto> getPersonalizedRoadmap(Long studentId, Long careerId) {
        CareerDetailDto career = careerService.getCareerDetail(careerId);
        SkillGapResponseDto gap = skillGapService.getDetailedSkillGap(studentId, careerId);

        Set<String> acquiredSkills = new HashSet<>();
        for (SkillGapItemDto item : gap.getStrongSkills()) {
            acquiredSkills.add(item.getSkillName().toLowerCase());
        }

        List<LearningResourceDto> allResources = learningResourceService.getAllResources(null, null, null);

        List<RoadmapStepDto> steps = new ArrayList<>();

        // Phase 1: Computer Science & IT Fundamentals
        steps.add(createStep(
            1,
            "Phase 1: IT & CS Foundations",
            "Core Computing, Data Structures & Networking",
            "4 - 6 Weeks",
            "Master computational fundamentals: algorithm complexity, memory management, HTTP/HTTPS protocols, TCP/IP, and operating system concepts essential for professional engineering.",
            List.of("Data Structures", "Algorithms", "Computer Networks", "Operating Systems", "Git"),
            acquiredSkills,
            allResources,
            "Build a command-line utility implementing custom data structures and packet simulation."
        ));

        // Phase 2: Core Programming & Languages
        List<String> langSkills = career.getLanguages().stream().map(CareerSkillItemDto::getName).toList();
        if (langSkills.isEmpty()) langSkills = List.of("Java", "Python", "JavaScript");
        steps.add(createStep(
            2,
            "Phase 2: Core Programming & Languages",
            "Language Fluency & Object-Oriented/Functional Design",
            "6 - 8 Weeks",
            "Develop deep syntax fluency and idiomatic programming practices in the primary languages required for " + career.getTitle() + ".",
            langSkills,
            acquiredSkills,
            allResources,
            "Construct a fully modular CLI application with unit tests, clean code principles, and exception handling."
        ));

        // Phase 3: Modern Frameworks & Developer Tooling
        List<String> frameworkSkills = career.getFrameworks().stream().map(CareerSkillItemDto::getName).toList();
        if (frameworkSkills.isEmpty()) frameworkSkills = List.of("Spring Boot", "React", "Node.js");
        steps.add(createStep(
            3,
            "Phase 3: Frameworks & Developer Tooling",
            "Enterprise Frameworks, Component Design & Tooling",
            "8 - 10 Weeks",
            "Harness enterprise frameworks and rapid development tooling to engineer scalable services, responsive components, and clean architectural boundaries.",
            frameworkSkills,
            acquiredSkills,
            allResources,
            "Develop a full multi-tier web application or microservice utilizing modern reactive patterns and linting/formatting standards."
        ));

        // Phase 4: Database & State Management
        List<String> dbSkills = career.getDatabases().stream().map(CareerSkillItemDto::getName).toList();
        if (dbSkills.isEmpty()) dbSkills = List.of("SQL", "PostgreSQL", "Redis");
        steps.add(createStep(
            4,
            "Phase 4: Data Persistence & Architecture",
            "Relational Modeling, Indexing & Query Optimization",
            "4 - 6 Weeks",
            "Design normalized relational schemas, implement indexing strategies, transactions (ACID), and master query optimization techniques.",
            dbSkills,
            acquiredSkills,
            allResources,
            "Architect a high-performance database schema with migration scripts (Flyway/Liquibase), complex analytical queries, and caching."
        ));

        // Phase 5: Architecture, APIs & System Design
        steps.add(createStep(
            5,
            "Phase 5: Architecture, APIs & System Design",
            "RESTful Services, Authentication & Security",
            "6 - 8 Weeks",
            "Design robust REST APIs, JWT authentication, OAuth2, role-based access control (RBAC), and explore distributed caching and microservice patterns.",
            List.of("REST API", "System Design", "JWT Security", "Spring Security", "Microservices"),
            acquiredSkills,
            allResources,
            "Implement a secure API Gateway with rate limiting, token refresh flows, and comprehensive Swagger/OpenAPI documentation."
        ));

        // Phase 6: Cloud, DevOps & Deployment
        List<String> devopsSkills = career.getDeployment().stream().map(CareerSkillItemDto::getName).toList();
        if (devopsSkills.isEmpty()) devopsSkills = List.of("Docker", "Kubernetes", "AWS", "CI/CD");
        steps.add(createStep(
            6,
            "Phase 6: Cloud, DevOps & CI/CD",
            "Containerization, Orchestration & Cloud Infrastructure",
            "4 - 6 Weeks",
            "Package applications in Docker containers, configure CI/CD deployment pipelines (GitHub Actions), and provision cloud resources.",
            devopsSkills,
            acquiredSkills,
            allResources,
            "Containerize the backend & frontend with multi-stage Docker builds and deploy via automated CI/CD pipeline to a live cloud host."
        ));

        // Phase 7: Real-World Capstone & Career Readiness
        steps.add(createStep(
            7,
            "Phase 7: Capstone Project & Career Readiness",
            "End-to-End Production Portfolio & Interview Mastery",
            "4 - 6 Weeks",
            "Synthesize all acquired skills into an end-to-end production-grade project, polished technical resume, GitHub portfolio, and technical interview preparation.",
            List.of("Problem Solving", "Communication", "System Design", "Testing"),
            acquiredSkills,
            allResources,
            "Deploy a production-ready Capstone project with live demo URL, architecture diagram, test coverage >80%, and recorded video walkthrough."
        ));

        // Set status progression (first non-completed is IN_PROGRESS, subsequent UPCOMING)
        boolean encounteredInProgress = false;
        for (RoadmapStepDto step : steps) {
            if (step.isCompleted()) {
                step.setStatus("COMPLETED");
            } else if (!encounteredInProgress) {
                step.setStatus("IN_PROGRESS");
                encounteredInProgress = true;
            } else {
                step.setStatus("UPCOMING");
            }
        }

        return steps;
    }

    private RoadmapStepDto createStep(
            int phaseNum,
            String phaseName,
            String title,
            String duration,
            String description,
            List<String> skills,
            Set<String> userSkills,
            List<LearningResourceDto> allResources,
            String milestoneProject) {

        int matchingCount = 0;
        for (String s : skills) {
            if (userSkills.contains(s.toLowerCase())) {
                matchingCount++;
            }
        }

        boolean completed = !skills.isEmpty() && matchingCount == skills.size();

        // Match resources
        List<LearningResourceDto> matchedRes = new ArrayList<>();
        for (LearningResourceDto r : allResources) {
            if (r.getSkillName() != null) {
                for (String s : skills) {
                    if (r.getSkillName().equalsIgnoreCase(s)) {
                        matchedRes.add(r);
                        break;
                    }
                }
            }
            if (matchedRes.size() >= 3) break;
        }

        return new RoadmapStepDto(
            phaseNum,
            phaseName,
            title,
            duration,
            description,
            skills,
            matchedRes,
            milestoneProject,
            completed,
            completed ? "COMPLETED" : "UPCOMING"
        );
    }
}
