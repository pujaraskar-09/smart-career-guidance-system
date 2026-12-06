package com.smartcareer.backend.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.smartcareer.backend.dto.career.LearningResourceDto;
import com.smartcareer.backend.dto.career.SkillGapItemDto;
import com.smartcareer.backend.dto.career.SkillGapResponseDto;
import com.smartcareer.backend.entity.LearningResource;
import com.smartcareer.backend.repository.LearningResourceRepository;
import com.smartcareer.backend.repository.SkillRepository;

@Service
public class LearningResourceService {

    private final LearningResourceRepository resourceRepository;
    private final SkillRepository skillRepository;
    private final SkillGapService skillGapService;

    // Verified canonical catalog organized across 4 clear categories:
    // A. Coding & Problem-Solving Practice (PRACTICE)
    // B. YouTube Video Tutorials (YOUTUBE)
    // C. Structured Courses — Coursera Free Audit Access (COURSES)
    // D. Subject Tutorials & Official Documentation (PLATFORMS)
    private static final List<LearningResourceDto> VERIFIED_CURATED_CATALOG = new ArrayList<>();

    static {
        long idGen = 1000L;

        // =========================================================================
        // CATEGORY A: CODING & PROBLEM-SOLVING PRACTICE (LeetCode, HackerRank, GFG, etc.)
        // =========================================================================
        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "LeetCode — Top Interview 150", "PRACTICE",
                "https://leetcode.com/studyplan/top-interview-150/",
                "Curated interview problem set covering arrays, two-pointers, trees, dynamic programming, and graphs.",
                "INTERMEDIATE", "PRACTICE", "SKILL_SPECIFIC", "150 Problems", "LeetCode", true, "FREE", "DSA", "Data Structures & Algorithms"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "LeetCode — Top SQL 50 Study Plan", "PRACTICE",
                "https://leetcode.com/studyplan/top-sql-50/",
                "Solve 50 real-world database queries covering joins, aggregates, subqueries, and window functions.",
                "INTERMEDIATE", "PRACTICE", "SKILL_SPECIFIC", "50 Problems", "LeetCode", true, "FREE", "SQL", "SQL & Databases"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "GeeksforGeeks — DSA Practice Portal", "PRACTICE",
                "https://practice.geeksforgeeks.org/",
                "Solve topic-wise coding challenges, problem of the day, and company-specific interview archives.",
                "ALL_LEVELS", "PRACTICE", "GENERAL_FOUNDATION", "Problem of the Day", "GeeksforGeeks", true, "FREE", "DSA", "Data Structures & Algorithms"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "HackerRank — Problem Solving & Algorithms", "PRACTICE",
                "https://www.hackerrank.com/domains/algorithms",
                "Solve algorithmic challenges in recursion, sorting, and search to earn skill verification badges.",
                "BEGINNER", "PRACTICE", "SKILL_SPECIFIC", "Skill Badges", "HackerRank", true, "FREE", "DSA", "Data Structures & Algorithms"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "HackerRank — Python Practice Track", "PRACTICE",
                "https://www.hackerrank.com/domains/python",
                "Hands-on Python challenges covering data types, strings, comprehensions, regex, and built-ins.",
                "BEGINNER", "PRACTICE", "SKILL_SPECIFIC", "Skill Badges", "HackerRank", true, "FREE", "Python", "Python, Java, C & C++"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "HackerRank — SQL Practice Track", "PRACTICE",
                "https://www.hackerrank.com/domains/sql",
                "Practice SQL queries against live databases with basic, intermediate, and advanced challenges.",
                "INTERMEDIATE", "PRACTICE", "SKILL_SPECIFIC", "Skill Badges", "HackerRank", true, "FREE", "SQL", "SQL & Databases"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "HackerRank — Java Practice Track", "PRACTICE",
                "https://www.hackerrank.com/domains/java",
                "Solve core Java challenges covering OOP, inheritance, interfaces, exception handling, and collections.",
                "BEGINNER", "PRACTICE", "SKILL_SPECIFIC", "Skill Badges", "HackerRank", true, "FREE", "Java", "Python, Java, C & C++"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "freeCodeCamp — JavaScript Algorithms & Data Structures", "PRACTICE",
                "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/",
                "Interactive coding curriculum covering JavaScript fundamentals, ES6, arrays, objects, and algorithms.",
                "BEGINNER", "PRACTICE", "SKILL_SPECIFIC", "300 Hours", "freeCodeCamp", true, "FREE", "JavaScript", "HTML, CSS, JavaScript & React"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "PortSwigger — Web Security Academy Labs", "PRACTICE",
                "https://portswigger.net/web-security",
                "Free interactive browser labs covering SQL injection, XSS, CSRF, and API vulnerability exploitation.",
                "ALL_LEVELS", "PRACTICE", "SKILL_SPECIFIC", "Interactive Labs", "PortSwigger", true, "FREE", "Web Security", "Cybersecurity & Networking"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "TryHackMe — Pre-Security Practice Path", "PRACTICE",
                "https://tryhackme.com/path/outline/pre-security",
                "Hands-on browser rooms covering network fundamentals, Linux terminal, cryptography, and defense basics.",
                "BEGINNER", "PRACTICE", "SKILL_SPECIFIC", "40 Hours", "TryHackMe", false, "FREEMIUM", "Cybersecurity", "Cybersecurity & Networking"));

        // =========================================================================
        // CATEGORY B: YOUTUBE VIDEO TUTORIALS (Verified Educational Channels)
        // =========================================================================
        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "freeCodeCamp — Python Full Course for Beginners", "YOUTUBE",
                "https://www.youtube.com/watch?v=rfscVS0vtbw",
                "4.5-hour complete tutorial covering Python variables, loops, lists, dictionaries, and functions.",
                "BEGINNER", "YOUTUBE", "GENERAL_FOUNDATION", "4.5 Hours", "freeCodeCamp.org", true, "FREE", "Python", "Python, Java, C & C++"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "freeCodeCamp — Java Full Course for Beginners", "YOUTUBE",
                "https://www.youtube.com/watch?v=A74TOX803D0",
                "9.5-hour comprehensive Java course covering OOP concepts, collections, streams, and file I/O.",
                "BEGINNER", "YOUTUBE", "GENERAL_FOUNDATION", "9.5 Hours", "freeCodeCamp.org", true, "FREE", "Java", "Python, Java, C & C++"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "freeCodeCamp — React Course: Beginner to Advanced", "YOUTUBE",
                "https://www.youtube.com/watch?v=bMknfKXIFA8",
                "12-hour video tutorial building real-world single-page apps with React components, hooks, and state.",
                "INTERMEDIATE", "YOUTUBE", "SKILL_SPECIFIC", "12 Hours", "freeCodeCamp.org", true, "FREE", "React", "HTML, CSS, JavaScript & React"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "freeCodeCamp — HTML & CSS Full Course", "YOUTUBE",
                "https://www.youtube.com/watch?v=mU6anWqZJcc",
                "11-hour structured video tutorial covering responsive layout, Flexbox, CSS Grid, and modern design.",
                "BEGINNER", "YOUTUBE", "GENERAL_FOUNDATION", "11 Hours", "freeCodeCamp.org", true, "FREE", "HTML/CSS", "HTML, CSS, JavaScript & React"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "freeCodeCamp — C++ Tutorial for Beginners", "YOUTUBE",
                "https://www.youtube.com/watch?v=vLnPwxZdW4Y",
                "4-hour video tutorial covering C++ syntax, pointers, memory management, classes, and templates.",
                "BEGINNER", "YOUTUBE", "SKILL_SPECIFIC", "4 Hours", "freeCodeCamp.org", true, "FREE", "C++", "Python, Java, C & C++"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "freeCodeCamp — C Programming Tutorial for Beginners", "YOUTUBE",
                "https://www.youtube.com/watch?v=KJgsSFOSQv0",
                "4-hour video course on C syntax, pointers, memory addressing, arrays, and standard libraries.",
                "BEGINNER", "YOUTUBE", "SKILL_SPECIFIC", "4 Hours", "freeCodeCamp.org", true, "FREE", "C", "Python, Java, C & C++"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "freeCodeCamp — Algorithms and Data Structures Tutorial", "YOUTUBE",
                "https://www.youtube.com/watch?v=8hly31xKli0",
                "5.5-hour deep dive into arrays, linked lists, trees, graphs, sorting, and Big-O runtime analysis.",
                "INTERMEDIATE", "YOUTUBE", "GENERAL_FOUNDATION", "5.5 Hours", "freeCodeCamp.org", true, "FREE", "DSA", "Data Structures & Algorithms"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "freeCodeCamp — SQL Database Course for Beginners", "YOUTUBE",
                "https://www.youtube.com/watch?v=HXV3zeQKqGY",
                "4.5-hour relational database course covering schema design, CRUD, joins, and aggregate queries.",
                "BEGINNER", "YOUTUBE", "GENERAL_FOUNDATION", "4.5 Hours", "freeCodeCamp.org", true, "FREE", "SQL", "SQL & Databases"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "freeCodeCamp — Spring Boot Tutorial for Beginners", "YOUTUBE",
                "https://www.youtube.com/watch?v=9SGDpanrc8U",
                "2-hour end-to-end tutorial covering Spring Boot architecture, dependency injection, and REST APIs.",
                "INTERMEDIATE", "YOUTUBE", "SKILL_SPECIFIC", "2 Hours", "freeCodeCamp.org", true, "FREE", "Spring Boot", "Python, Java, C & C++"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "freeCodeCamp — Data Science for Beginners", "YOUTUBE",
                "https://www.youtube.com/watch?v=ua-CiDNNj30",
                "6-hour video guide covering data science workflow, exploratory analysis, statistics, and modeling.",
                "BEGINNER", "YOUTUBE", "GENERAL_FOUNDATION", "6 Hours", "freeCodeCamp.org", true, "FREE", "Data Science", "Data Science & AI"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "freeCodeCamp — AWS Cloud Practitioner Full Course", "YOUTUBE",
                "https://www.youtube.com/watch?v=SOTamWNgDKc",
                "13-hour video course covering cloud infrastructure, virtualization, VPC networking, storage, and IAM.",
                "BEGINNER", "YOUTUBE", "SKILL_SPECIFIC", "13 Hours", "freeCodeCamp.org", true, "FREE", "AWS", "Cloud Computing"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "freeCodeCamp — DevOps Engineering Full Course", "YOUTUBE",
                "https://www.youtube.com/watch?v=j5Zsa_eOXeY",
                "3-hour video guide to CI/CD pipelines, container orchestration, infrastructure as code, and cloud deploy.",
                "BEGINNER", "YOUTUBE", "SKILL_SPECIFIC", "3 Hours", "freeCodeCamp.org", true, "FREE", "DevOps", "DevOps"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "freeCodeCamp — Git & GitHub Crash Course", "YOUTUBE",
                "https://www.youtube.com/watch?v=RGOj5yH7evk",
                "1-hour fast-paced tutorial on Git branching, commits, pull requests, and collaborative workflows.",
                "BEGINNER", "YOUTUBE", "GENERAL_FOUNDATION", "1 Hour", "freeCodeCamp.org", true, "FREE", "Git", "DevOps"));

        // =========================================================================
        // CATEGORY C: STRUCTURED COURSES — COURSERA (VERIFIED FREE AUDIT ACCESS ONLY)
        // =========================================================================
        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "Coursera — Programming for Everybody (Python)", "COURSES",
                "https://www.coursera.org/learn/python",
                "University course covering Python fundamentals, variables, loops, and functions. All video lectures & readings free to audit.",
                "BEGINNER", "COURSES", "GENERAL_FOUNDATION", "Self-Paced (30 Hours)", "University of Michigan (Coursera)", false, "FREEMIUM", "Python", "Python, Java, C & C++"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "Coursera — Supervised Machine Learning", "COURSES",
                "https://www.coursera.org/learn/machine-learning",
                "Foundational ML course covering linear regression, logistic regression, and neural networks. All lecture videos free to audit.",
                "BEGINNER", "COURSES", "SKILL_SPECIFIC", "Self-Paced (33 Hours)", "DeepLearning.AI / Stanford (Coursera)", false, "FREEMIUM", "Machine Learning", "Data Science & AI"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "Coursera — HTML, CSS, and Javascript for Web Developers", "COURSES",
                "https://www.coursera.org/learn/html-css-javascript-for-web-developers",
                "University course on responsive web layout, CSS framework principles, and JavaScript basics. All lectures free to audit.",
                "BEGINNER", "COURSES", "GENERAL_FOUNDATION", "Self-Paced (40 Hours)", "Johns Hopkins University (Coursera)", false, "FREEMIUM", "HTML/CSS", "HTML, CSS, JavaScript & React"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "Coursera — SQL for Data Science", "COURSES",
                "https://www.coursera.org/learn/sql-for-data-science",
                "Practical relational database querying, filtering, sorting, joins, and aggregates. All lectures & materials free to audit.",
                "BEGINNER", "COURSES", "SKILL_SPECIFIC", "Self-Paced (14 Hours)", "UC Davis (Coursera)", false, "FREEMIUM", "SQL", "SQL & Databases"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "Coursera — Introduction to Web Development with HTML, CSS, JavaScript", "COURSES",
                "https://www.coursera.org/learn/introduction-to-web-development-with-html-css-javascript",
                "IBM developer course on building responsive web interfaces, DOM manipulation, and modern web apps. Free to audit.",
                "BEGINNER", "COURSES", "GENERAL_FOUNDATION", "Self-Paced (13 Hours)", "IBM (Coursera)", false, "FREEMIUM", "Frontend", "HTML, CSS, JavaScript & React"));

        // =========================================================================
        // CATEGORY D: SUBJECT TUTORIALS & DOCUMENTATION (W3Schools, GFG, Official Docs)
        // =========================================================================
        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "W3Schools — Python Tutorial & Online Sandbox", "PLATFORMS",
                "https://www.w3schools.com/python/",
                "Beginner-friendly Python tutorial with live in-browser compiler, code examples, and practice exercises.",
                "BEGINNER", "PLATFORMS", "GENERAL_FOUNDATION", "Interactive Sandbox", "W3Schools", true, "FREE", "Python", "Python, Java, C & C++"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "W3Schools — SQL Tutorial & Database Sandbox", "PLATFORMS",
                "https://www.w3schools.com/sql/",
                "Interactive SQL tutorial with live query execution against sample relational database tables.",
                "BEGINNER", "PLATFORMS", "GENERAL_FOUNDATION", "Interactive Sandbox", "W3Schools", true, "FREE", "SQL", "SQL & Databases"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "W3Schools — HTML & CSS Tutorials", "PLATFORMS",
                "https://www.w3schools.com/html/",
                "Hands-on web development notes, interactive editors, color pickers, and responsive CSS guides.",
                "BEGINNER", "PLATFORMS", "GENERAL_FOUNDATION", "Interactive Sandbox", "W3Schools", true, "FREE", "HTML/CSS", "HTML, CSS, JavaScript & React"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "W3Schools — JavaScript Tutorial", "PLATFORMS",
                "https://www.w3schools.com/js/",
                "Step-by-step clientside JavaScript guide with live editor examples covering DOM, functions, and events.",
                "BEGINNER", "PLATFORMS", "GENERAL_FOUNDATION", "Interactive Sandbox", "W3Schools", true, "FREE", "JavaScript", "HTML, CSS, JavaScript & React"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "W3Schools — Java Tutorial", "PLATFORMS",
                "https://www.w3schools.com/java/",
                "Beginner-friendly Java tutorial covering syntax, methods, OOP classes, and live code examples.",
                "BEGINNER", "PLATFORMS", "GENERAL_FOUNDATION", "Interactive Sandbox", "W3Schools", true, "FREE", "Java", "Python, Java, C & C++"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "GeeksforGeeks — Computer Science Tutorials", "PLATFORMS",
                "https://www.geeksforgeeks.org/",
                "In-depth computer science tutorials covering algorithms, data structures, DBMS, OS, and networking.",
                "ALL_LEVELS", "PLATFORMS", "GENERAL_FOUNDATION", "Reference Docs", "GeeksforGeeks", true, "FREE", "DSA", "Data Structures & Algorithms"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "React.dev — Official Documentation & Tutorial", "PLATFORMS",
                "https://react.dev/learn",
                "The authoritative interactive React documentation covering component hierarchy, state, and hooks.",
                "BEGINNER", "PLATFORMS", "SKILL_SPECIFIC", "Official Docs", "React.dev", true, "FREE", "React", "HTML, CSS, JavaScript & React"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "Python.org — Official Python 3 Tutorial", "PLATFORMS",
                "https://docs.python.org/3/tutorial/",
                "Authoritative guide from the Python Software Foundation covering syntax, modules, and standard library.",
                "BEGINNER", "PLATFORMS", "GENERAL_FOUNDATION", "Official Docs", "Python Software Foundation", true, "FREE", "Python", "Python, Java, C & C++"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "Oracle Dev.java — Official Java Tutorials", "PLATFORMS",
                "https://dev.java/learn/",
                "Official Oracle developer portal covering object-oriented programming, streams, and modern Java features.",
                "BEGINNER", "PLATFORMS", "GENERAL_FOUNDATION", "Official Portal", "Oracle", true, "FREE", "Java", "Python, Java, C & C++"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "PostgreSQL.org — Official Documentation & Tutorial", "PLATFORMS",
                "https://www.postgresql.org/docs/current/tutorial.html",
                "Official PostgreSQL manual covering relational tables, SQL queries, joins, aggregates, and indexing.",
                "BEGINNER", "PLATFORMS", "GENERAL_FOUNDATION", "Official Manual", "PostgreSQL Official", true, "FREE", "SQL", "SQL & Databases"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "Docker Docs — Official Get Started Guide", "PLATFORMS",
                "https://docs.docker.com/get-started/",
                "Official hands-on guide explaining containerization, Dockerfiles, images, containers, and Compose.",
                "BEGINNER", "PLATFORMS", "SKILL_SPECIFIC", "Official Guide", "Docker Docs", true, "FREE", "Docker", "DevOps"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "Git SCM — Pro Git Book", "PLATFORMS",
                "https://git-scm.com/book/en/v2",
                "Complete official book on Git version control: branching strategies, merging, remotes, and workflows.",
                "ALL_LEVELS", "PLATFORMS", "GENERAL_FOUNDATION", "Official Book", "Git SCM", true, "FREE", "Git", "DevOps"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "Linux Journey — Grasshopper to Guru", "PLATFORMS",
                "https://linuxjourney.com/",
                "Interactive guide covering command line basics, navigation, permissions, and process management.",
                "BEGINNER", "PLATFORMS", "SKILL_SPECIFIC", "Interactive Guide", "Linux Journey", true, "FREE", "Linux", "DevOps"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "Spring.io — Spring Boot Official Guides", "PLATFORMS",
                "https://spring.io/quickstart",
                "Official step-by-step guides to building production-ready REST APIs and microservices with Spring Boot.",
                "INTERMEDIATE", "PLATFORMS", "SKILL_SPECIFIC", "Official Quickstart", "Spring.io", true, "FREE", "Spring Boot", "Python, Java, C & C++"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "AWS Skill Builder — Cloud Practitioner Training", "PLATFORMS",
                "https://explore.skillbuilder.aws/learn",
                "Official digital training on fundamental AWS cloud concepts, core services (EC2, S3), and architecture.",
                "BEGINNER", "PLATFORMS", "SKILL_SPECIFIC", "Digital Training", "AWS Official", true, "FREE", "AWS", "Cloud Computing"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "Microsoft Learn — Azure Fundamentals (AZ-900)", "PLATFORMS",
                "https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-az-900/",
                "Official interactive learning modules covering Azure cloud concepts, architecture, and compute.",
                "BEGINNER", "PLATFORMS", "SKILL_SPECIFIC", "Official Modules", "Microsoft Learn", true, "FREE", "Azure", "Cloud Computing"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "OWASP Foundation — Top 10 Security Risks", "PLATFORMS",
                "https://owasp.org/www-project-top-ten/",
                "Globally recognized standard awareness document describing the top 10 web application vulnerabilities.",
                "INTERMEDIATE", "PLATFORMS", "SKILL_SPECIFIC", "Standard Guidelines", "OWASP Foundation", true, "FREE", "Cybersecurity", "Cybersecurity & Networking"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "Cisco Skills for All — Networking Basics", "PLATFORMS",
                "https://skillsforall.com/course/networking-basics",
                "Official foundational Cisco course on network protocols, IP addressing, subnets, routers, and switches.",
                "BEGINNER", "PLATFORMS", "SKILL_SPECIFIC", "Course Modules", "Cisco Skills for All", true, "FREE", "Networking", "Cybersecurity & Networking"));

        VERIFIED_CURATED_CATALOG.add(createDto(idGen++, "MDN Web Docs — Structuring the Web with HTML", "PLATFORMS",
                "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content",
                "Authoritative reference guide covering semantic HTML tags, document structure, and accessibility.",
                "BEGINNER", "PLATFORMS", "GENERAL_FOUNDATION", "Official Reference", "Mozilla MDN", true, "FREE", "HTML/CSS", "HTML, CSS, JavaScript & React"));
    }

    private static LearningResourceDto createDto(Long id, String title, String type, String url,
            String description, String difficulty, String category, String scope,
            String estimatedTime, String provider, boolean isFree, String pricing,
            String skillName, String subject) {
        LearningResourceDto dto = new LearningResourceDto();
        dto.setId(id);
        dto.setTitle(title);
        dto.setType(type);
        dto.setUrl(url);
        dto.setDescription(description);
        dto.setDifficulty(difficulty);
        dto.setCategory(category);
        dto.setScope(scope);
        dto.setEstimatedTime(estimatedTime);
        dto.setProvider(provider);
        dto.setIsFree(isFree);
        dto.setPricing(pricing);
        dto.setSkillName(skillName);
        dto.setSubject(subject);
        return dto;
    }

    public LearningResourceService(
            LearningResourceRepository resourceRepository,
            SkillRepository skillRepository,
            SkillGapService skillGapService) {
        this.resourceRepository = resourceRepository;
        this.skillRepository = skillRepository;
        this.skillGapService = skillGapService;
    }

    public List<LearningResourceDto> getAllResources(String category, String difficulty, String type) {
        return getAllResources(category, difficulty, type, null, null);
    }

    public List<LearningResourceDto> getAllResources(String category, String difficulty, String type, String subject, String skill) {
        List<LearningResourceDto> all = new ArrayList<>();

        // 1. Load database resources if any
        try {
            List<LearningResource> dbResources = resourceRepository.findAll();
            for (LearningResource r : dbResources) {
                all.add(toDto(r));
            }
        } catch (Exception ignored) {
        }

        // 2. Merge verified curated catalog (avoid duplicate URLs)
        Set<String> existingUrls = all.stream()
                .filter(r -> r.getUrl() != null)
                .map(r -> r.getUrl().trim().toLowerCase())
                .collect(Collectors.toSet());

        for (LearningResourceDto curated : VERIFIED_CURATED_CATALOG) {
            if (curated.getUrl() != null && !existingUrls.contains(curated.getUrl().trim().toLowerCase())) {
                all.add(curated);
            }
        }

        // 3. Apply filters
        return all.stream()
            .filter(r -> category == null || category.trim().isEmpty() || "ALL".equalsIgnoreCase(category.trim()) ||
                    (r.getCategory() != null && r.getCategory().equalsIgnoreCase(category.trim())))
            .filter(r -> difficulty == null || difficulty.trim().isEmpty() || "ALL".equalsIgnoreCase(difficulty.trim()) ||
                    (r.getDifficulty() != null && r.getDifficulty().equalsIgnoreCase(difficulty.trim())))
            .filter(r -> type == null || type.trim().isEmpty() || "ALL".equalsIgnoreCase(type.trim()) ||
                    (r.getType() != null && r.getType().equalsIgnoreCase(type.trim())))
            .filter(r -> subject == null || subject.trim().isEmpty() || "ALL".equalsIgnoreCase(subject.trim()) ||
                    (r.getSubject() != null && r.getSubject().equalsIgnoreCase(subject.trim())))
            .filter(r -> skill == null || skill.trim().isEmpty() || "ALL".equalsIgnoreCase(skill.trim()) ||
                    matchesSkill(r, skill.trim()))
            .collect(Collectors.toList());
    }

    private boolean matchesSkill(LearningResourceDto r, String skillQuery) {
        if (skillQuery == null || skillQuery.isEmpty()) return true;
        String q = skillQuery.toLowerCase();
        if (r.getSkillName() != null && r.getSkillName().toLowerCase().contains(q)) return true;
        if (r.getTitle() != null && r.getTitle().toLowerCase().contains(q)) return true;
        if (r.getDescription() != null && r.getDescription().toLowerCase().contains(q)) return true;
        return false;
    }

    public Map<String, List<LearningResourceDto>> getPersonalizedResources(Long studentId, Long careerId) {
        Map<String, List<LearningResourceDto>> result = new HashMap<>();

        Set<String> missingSkillNames = new HashSet<>();
        Set<String> improveSkillNames = new HashSet<>();

        if (studentId != null && careerId != null) {
            try {
                SkillGapResponseDto gap = skillGapService.getDetailedSkillGap(studentId, careerId);
                if (gap != null) {
                    if (gap.getMissingSkills() != null) {
                        for (SkillGapItemDto item : gap.getMissingSkills()) {
                            if (item.getSkillName() != null) {
                                missingSkillNames.add(item.getSkillName().trim().toLowerCase());
                            }
                        }
                    }
                    if (gap.getImproveSkills() != null) {
                        for (SkillGapItemDto item : gap.getImproveSkills()) {
                            if (item.getSkillName() != null) {
                                improveSkillNames.add(item.getSkillName().trim().toLowerCase());
                            }
                        }
                    }
                }
            } catch (Exception ignored) {
            }
        }

        Set<String> allTargetSkills = new HashSet<>();
        allTargetSkills.addAll(missingSkillNames);
        allTargetSkills.addAll(improveSkillNames);

        List<LearningResourceDto> all = getAllResources(null, null, null, null, null);
        List<LearningResourceDto> gapBased = new ArrayList<>();
        List<LearningResourceDto> careerSpecific = new ArrayList<>();
        List<LearningResourceDto> generalFoundation = new ArrayList<>();

        for (LearningResourceDto r : all) {
            if (!allTargetSkills.isEmpty()) {
                for (String gapSkill : allTargetSkills) {
                    if (matchesSkill(r, gapSkill)) {
                        gapBased.add(r);
                        break;
                    }
                }
            }

            if (r.getCareerId() != null && r.getCareerId().equals(careerId)) {
                careerSpecific.add(r);
            }

            if ("GENERAL_FOUNDATION".equalsIgnoreCase(r.getScope())) {
                generalFoundation.add(r);
            }
        }

        // Recommended for you (prioritizing gap based, then career specific, then foundation)
        List<LearningResourceDto> recommended = new ArrayList<>();
        recommended.addAll(gapBased.stream().limit(8).toList());
        for (LearningResourceDto cs : careerSpecific) {
            if (!recommended.contains(cs)) {
                recommended.add(cs);
            }
            if (recommended.size() >= 10) break;
        }
        if (recommended.isEmpty()) {
            recommended.addAll(all.stream().limit(8).toList());
        }

        result.put("recommendedForYou", recommended);
        result.put("gapBasedResources", gapBased);
        result.put("careerSpecificResources", careerSpecific);
        result.put("generalFoundationResources", generalFoundation);
        result.put("allResources", all);

        return result;
    }

    public LearningResourceDto toDto(LearningResource r) {
        LearningResourceDto dto = new LearningResourceDto();
        dto.setId(r.getId());
        dto.setTitle(r.getTitle());
        dto.setType(r.getType());
        dto.setUrl(r.getUrl());
        dto.setDescription(r.getDescription());
        dto.setDifficulty(r.getDifficulty());
        dto.setCategory(r.getCategory());
        dto.setScope(r.getScope());
        dto.setEstimatedTime(r.getEstimatedTime());
        dto.setProvider(r.getProvider());
        dto.setIsFree(r.getIsFree());
        dto.setPricing(Boolean.FALSE.equals(r.getIsFree()) ? "PAID" : "FREE");
        dto.setCareerId(r.getCareerId());
        if (r.getSkill() != null) {
            dto.setSkillName(r.getSkill().getName());
        }
        dto.setSubject(inferSubject(r.getTitle(), dto.getSkillName(), r.getCategory()));
        return dto;
    }

    private String inferSubject(String title, String skillName, String category) {
        String combined = ((title != null ? title : "") + " " + (skillName != null ? skillName : "")).toLowerCase();
        if (combined.contains("react") || combined.contains("html") || combined.contains("css") || combined.contains("javascript") || combined.contains("frontend")) {
            return "HTML, CSS, JavaScript & React";
        }
        if (combined.contains("python") || combined.contains("java") || combined.contains("c++") || combined.contains(" c ") || combined.contains("spring")) {
            return "Python, Java, C & C++";
        }
        if (combined.contains("dsa") || combined.contains("algorithm") || combined.contains("data structure") || combined.contains("tree") || combined.contains("graph")) {
            return "Data Structures & Algorithms";
        }
        if (combined.contains("machine learning") || combined.contains("data science") || combined.contains("deep learning") || combined.contains("ai") || combined.contains("statistics")) {
            return "Data Science & AI";
        }
        if (combined.contains("sql") || combined.contains("database") || combined.contains("postgres") || combined.contains("mongodb")) {
            return "SQL & Databases";
        }
        if (combined.contains("aws") || combined.contains("azure") || combined.contains("cloud") || combined.contains("gcp")) {
            return "Cloud Computing";
        }
        if (combined.contains("linux") || combined.contains("git") || combined.contains("docker") || combined.contains("kubernetes") || combined.contains("devops") || combined.contains("ci/cd")) {
            return "DevOps";
        }
        if (combined.contains("security") || combined.contains("network") || combined.contains("owasp") || combined.contains("burp") || combined.contains("hacker")) {
            return "Cybersecurity & Networking";
        }
        return "General Computer Science";
    }
}
