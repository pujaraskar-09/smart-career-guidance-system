package com.smartcareer.backend.config;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.CareerSkill;
import com.smartcareer.backend.entity.LearningResource;
import com.smartcareer.backend.entity.Skill;
import com.smartcareer.backend.repository.CareerRepository;
import com.smartcareer.backend.repository.CareerSkillRepository;
import com.smartcareer.backend.repository.LearningResourceRepository;
import com.smartcareer.backend.repository.SkillRepository;

@Component
@Order(10)
public class DataInitializer implements CommandLineRunner {

    private final CareerRepository careerRepository;
    private final SkillRepository skillRepository;
    private final CareerSkillRepository careerSkillRepository;
    private final LearningResourceRepository resourceRepository;

    public DataInitializer(
            CareerRepository careerRepository,
            SkillRepository skillRepository,
            CareerSkillRepository careerSkillRepository,
            LearningResourceRepository resourceRepository) {
        this.careerRepository = careerRepository;
        this.skillRepository = skillRepository;
        this.careerSkillRepository = careerSkillRepository;
        this.resourceRepository = resourceRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        try {
            initCatalog();
        } catch (Exception e) {
            System.err.println("DataInitializer warning: " + e.getMessage());
        }
    }

    private void initCatalog() {
        System.out.println("Checking and enriching IT Careers catalog across 8 Sectors...");

        // 1. Seed or get Skills
        Map<String, Skill> skillMap = seedSkills();

        // 2. Define Careers across 8 Sectors
        List<CareerData> careersData = getPredefinedCareers();

        for (CareerData cd : careersData) {
            Career career = careerRepository.findByNameIgnoreCase(cd.title)
                .orElseGet(() -> {
                    Career c = new Career();
                    c.setName(cd.title);
                    return c;
                });

            career.setDescription(cd.description);
            career.setSector(cd.sector);
            career.setDomain(cd.domain);
            career.setWhatTheyDo(cd.whatTheyDo);
            career.setCommonJobTitles(cd.commonJobTitles);
            career.setExperienceLevel(cd.experienceLevel);
            career.setCertifications(cd.certifications);
            career.setSalaryRange(cd.salaryRange);
            career.setLearningPathSummary(cd.learningPathSummary);
            career.setRequiredSkills(cd.requiredSkills);
            career.setRequiredInterests(cd.requiredInterests);

            Career saved = careerRepository.save(career);

            // Connect CareerSkills idempotently
            List<CareerSkill> existingCs = careerSkillRepository.findByCareerId(saved.getId());
            Set<String> existingSkillNames = new HashSet<>();
            for (CareerSkill cs : existingCs) {
                if (cs.getSkill() != null && cs.getSkill().getName() != null) {
                    existingSkillNames.add(cs.getSkill().getName().trim().toLowerCase());
                }
            }

            for (SkillReq sr : cd.skills) {
                Skill skill = skillMap.get(sr.name.toLowerCase());
                if (skill != null && !existingSkillNames.contains(sr.name.trim().toLowerCase())) {
                    CareerSkill cs = new CareerSkill(saved, skill, sr.requiredLevel, sr.importance);
                    careerSkillRepository.save(cs);
                    existingSkillNames.add(sr.name.trim().toLowerCase());
                }
            }
        }

        // 3. Seed Authentic Learning Resources with real URLs
        seedResources(skillMap);

        System.out.println("DataInitializer completed successfully! Total careers: " + careerRepository.count());
    }

    private Map<String, Skill> seedSkills() {
        Map<String, Skill> map = new HashMap<>();

        String[][] rawSkills = {
            // Languages
            {"Java", "TECHNICAL", "LANGUAGE"},
            {"Python", "TECHNICAL", "LANGUAGE"},
            {"JavaScript", "TECHNICAL", "LANGUAGE"},
            {"TypeScript", "TECHNICAL", "LANGUAGE"},
            {"SQL", "TECHNICAL", "LANGUAGE"},
            {"C++", "TECHNICAL", "LANGUAGE"},
            {"C", "TECHNICAL", "LANGUAGE"},
            {"Go", "TECHNICAL", "LANGUAGE"},
            {"Rust", "TECHNICAL", "LANGUAGE"},
            {"Solidity", "TECHNICAL", "LANGUAGE"},
            {"Apex", "TECHNICAL", "LANGUAGE"},
            {"ABAP", "TECHNICAL", "LANGUAGE"},
            {"Dart", "TECHNICAL", "LANGUAGE"},
            {"HTML/CSS", "TECHNICAL", "LANGUAGE"},
            {"Bash/Shell", "TECHNICAL", "LANGUAGE"},

            // Frameworks
            {"Spring Boot", "TECHNICAL", "FRAMEWORK"},
            {"React", "TECHNICAL", "FRAMEWORK"},
            {"Node.js", "TECHNICAL", "FRAMEWORK"},
            {"Angular", "TECHNICAL", "FRAMEWORK"},
            {"Django", "TECHNICAL", "FRAMEWORK"},
            {"FastAPI", "TECHNICAL", "FRAMEWORK"},
            {"Flutter", "TECHNICAL", "FRAMEWORK"},
            {"Express.js", "TECHNICAL", "FRAMEWORK"},
            {"Next.js", "TECHNICAL", "FRAMEWORK"},
            {"PyTorch", "TECHNICAL", "FRAMEWORK"},
            {"TensorFlow", "TECHNICAL", "FRAMEWORK"},
            {"LangChain", "TECHNICAL", "FRAMEWORK"},
            {"Unity", "TECHNICAL", "FRAMEWORK"},

            // Databases & Big Data
            {"PostgreSQL", "TECHNICAL", "DATABASE"},
            {"MySQL", "TECHNICAL", "DATABASE"},
            {"MongoDB", "TECHNICAL", "DATABASE"},
            {"Redis", "TECHNICAL", "DATABASE"},
            {"Vector Databases", "TECHNICAL", "DATABASE"},
            {"Cassandra", "TECHNICAL", "DATABASE"},
            {"Spark", "TECHNICAL", "TOOL"},
            {"Kafka", "TECHNICAL", "TOOL"},
            {"Hadoop", "TECHNICAL", "TOOL"},

            // Tools & Platforms
            {"Git", "TECHNICAL", "TOOL"},
            {"Docker", "TECHNICAL", "TOOL"},
            {"Kubernetes", "TECHNICAL", "PLATFORM"},
            {"AWS", "TECHNICAL", "CLOUD"},
            {"Azure", "TECHNICAL", "CLOUD"},
            {"GCP", "TECHNICAL", "CLOUD"},
            {"Linux", "TECHNICAL", "PLATFORM"},
            {"Jenkins", "TECHNICAL", "TOOL"},
            {"Terraform", "TECHNICAL", "TOOL"},
            {"Figma", "TECHNICAL", "TOOL"},
            {"Selenium", "TECHNICAL", "TOOL"},
            {"Postman", "TECHNICAL", "TOOL"},
            {"JMeter", "TECHNICAL", "TOOL"},
            {"Wireshark", "TECHNICAL", "TOOL"},
            {"Metasploit", "TECHNICAL", "TOOL"},
            {"Power BI", "TECHNICAL", "TOOL"},
            {"Tableau", "TECHNICAL", "TOOL"},
            {"Jira", "PROFESSIONAL", "TOOL"},
            {"Salesforce CRM", "TECHNICAL", "PLATFORM"},
            {"SAP S/4HANA", "TECHNICAL", "PLATFORM"},
            {"ERP Systems", "TECHNICAL", "PLATFORM"},

            // Core CS & Methodologies
            {"Data Structures", "TECHNICAL", "CORE_CS"},
            {"Algorithms", "TECHNICAL", "CORE_CS"},
            {"System Design", "TECHNICAL", "CORE_CS"},
            {"REST API", "TECHNICAL", "CORE_CS"},
            {"Computer Networks", "TECHNICAL", "CORE_CS"},
            {"Operating Systems", "TECHNICAL", "CORE_CS"},
            {"Cybersecurity Fundamentals", "TECHNICAL", "CORE_CS"},
            {"Machine Learning", "TECHNICAL", "CORE_CS"},
            {"Deep Learning", "TECHNICAL", "CORE_CS"},
            {"Generative AI & LLMs", "TECHNICAL", "CORE_CS"},
            {"Prompt Engineering", "TECHNICAL", "CORE_CS"},
            {"Smart Contracts", "TECHNICAL", "CORE_CS"},
            {"DevSecOps", "TECHNICAL", "DEPLOYMENT"},
            {"CI/CD", "TECHNICAL", "DEPLOYMENT"},
            {"ETL & Data Pipelines", "TECHNICAL", "CORE_CS"},
            {"Agile/Scrum", "PROFESSIONAL", "METHODOLOGY"},

            // Professional
            {"Communication", "PROFESSIONAL", "SKILL"},
            {"Problem Solving", "PROFESSIONAL", "SKILL"},
            {"Teamwork", "PROFESSIONAL", "SKILL"},
            {"Leadership", "PROFESSIONAL", "SKILL"},
            {"Analytical Thinking", "PROFESSIONAL", "SKILL"}
        };

        for (String[] def : rawSkills) {
            String name = def[0];
            String cat = def[1];
            String type = def[2];

            Skill skill = skillRepository.findByNameIgnoreCase(name).orElseGet(() -> {
                Skill s = new Skill(name, cat);
                s.setSkillType(type);
                return skillRepository.save(s);
            });

            if (skill.getSkillType() == null || !skill.getSkillType().equals(type)) {
                skill.setSkillType(type);
                skill = skillRepository.save(skill);
            }
            map.put(name.toLowerCase(), skill);
        }

        return map;
    }

    private void seedResources(Map<String, Skill> skillMap) {
        if (resourceRepository.count() >= 35) {
            return;
        }

        List<LearningResource> list = new ArrayList<>();

        addRes(list, "Spring Boot Official Guides & Documentation", "DOCS", "https://spring.io/guides",
               "Official Spring Boot quickstart, tutorials and microservice architectures.", "BEGINNER", "OFFICIAL_DOCS", "GENERAL_FOUNDATION", "6 hours", "Spring.io", skillMap.get("spring boot"), null);

        addRes(list, "React Official Documentation & Interactive Tutorial", "DOCS", "https://react.dev/learn",
               "Hands-on interactive tutorial to learn React components, hooks, and modern state management.", "BEGINNER", "OFFICIAL_DOCS", "SKILL_SPECIFIC", "8 hours", "React.dev", skillMap.get("react"), null);

        addRes(list, "Mozilla MDN Web Docs: JavaScript Fundamentals", "DOCS", "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
               "Comprehensive, definitive JavaScript language guide, event loops, async/await, and modern ECMAScript features.", "BEGINNER", "OFFICIAL_DOCS", "SKILL_SPECIFIC", "10 hours", "MDN Web Docs", skillMap.get("javascript"), null);

        addRes(list, "PostgreSQL Tutorial for Beginners & Developers", "DOCS", "https://www.postgresqltutorial.com/",
               "Step-by-step practical guides covering relational modeling, joins, indexes, subqueries, and window functions.", "BEGINNER", "OFFICIAL_DOCS", "SKILL_SPECIFIC", "12 hours", "PostgreSQL Tutorial", skillMap.get("postgresql"), null);

        addRes(list, "Docker Official Getting Started Guide", "DOCS", "https://docs.docker.com/get-started/",
               "Learn containerization, Dockerfile creation, image management, and multi-container orchestration with Docker Compose.", "INTERMEDIATE", "OFFICIAL_DOCS", "SKILL_SPECIFIC", "5 hours", "Docker Docs", skillMap.get("docker"), null);

        addRes(list, "Kubernetes Basics & Interactive Tutorials", "DOCS", "https://kubernetes.io/docs/tutorials/kubernetes-basics/",
               "Interactive browser-based Kubernetes cluster setup, deployment creation, pod management, and service routing.", "ADVANCED", "OFFICIAL_DOCS", "SKILL_SPECIFIC", "8 hours", "Kubernetes.io", skillMap.get("kubernetes"), null);

        addRes(list, "freeCodeCamp: Full Stack Developer Course", "COURSE", "https://www.freecodecamp.org/learn",
               "Complete curriculum covering responsive web design, JavaScript algorithms, front-end libraries, and APIs.", "BEGINNER", "INTERACTIVE_PRACTICE", "GENERAL_FOUNDATION", "30 hours", "freeCodeCamp", null, null);

        addRes(list, "Kaggle Learn: Python for Data Science & ML", "COURSE", "https://www.kaggle.com/learn/python",
               "Fast-paced, hands-on micro-course covering data science syntax, pandas, and data manipulation.", "BEGINNER", "INTERACTIVE_PRACTICE", "SKILL_SPECIFIC", "5 hours", "Kaggle", skillMap.get("python"), null);

        addRes(list, "LeetCode: Top Interview 150 Study Plan", "PRACTICE", "https://leetcode.com/studyplan/top-interview-150/",
               "The definitive classic list of curated algorithmic problems covering arrays, trees, dynamic programming and graphs.", "INTERMEDIATE", "INTERACTIVE_PRACTICE", "GENERAL_FOUNDATION", "40 hours", "LeetCode", skillMap.get("algorithms"), null);

        addRes(list, "Git & GitHub Version Control Guide", "DOCS", "https://git-scm.com/doc",
               "Official Pro Git book chapters covering branching strategies, merge conflict resolution, and pull request workflows.", "BEGINNER", "OFFICIAL_DOCS", "SKILL_SPECIFIC", "4 hours", "Git-SCM", skillMap.get("git"), null);

        addRes(list, "AWS Cloud Practitioner Essentials", "COURSE", "https://aws.amazon.com/getting-started/",
               "Fundamental introduction to Amazon Web Services, cloud architecture, compute, storage, security and IAM.", "BEGINNER", "CERTIFICATION_PREP", "SKILL_SPECIFIC", "6 hours", "AWS Training", skillMap.get("aws"), null);

        addRes(list, "Linux Journey: Practical Linux Command Line", "TUTORIAL", "https://linuxjourney.com/",
               "Interactive visual guide to Linux navigation, file permissions, shell configuration, and process management.", "BEGINNER", "INTERACTIVE_PRACTICE", "SKILL_SPECIFIC", "6 hours", "Linux Journey", skillMap.get("linux"), null);

        addRes(list, "OWASP Top 10 Security Vulnerabilities Explained", "DOCS", "https://owasp.org/www-project-top-ten/",
               "The essential security standard for developers covering injection flaws, broken authentication, and sensitive data exposure.", "INTERMEDIATE", "OFFICIAL_DOCS", "SKILL_SPECIFIC", "4 hours", "OWASP", skillMap.get("cybersecurity fundamentals"), null);

        addRes(list, "Figma Design & Prototyping Essentials", "TUTORIAL", "https://help.figma.com/hc/en-us/categories/360002051613-Figma-design",
               "Official Figma tutorials for wireframing, auto-layout, design systems, interactive prototyping, and developer handoff.", "BEGINNER", "HANDS_ON_PROJECT", "SKILL_SPECIFIC", "8 hours", "Figma", skillMap.get("figma"), null);

        addRes(list, "PyTorch Deep Learning Zero to Mastery", "COURSE", "https://pytorch.org/tutorials/",
               "Official step-by-step PyTorch tutorials for tensors, neural networks, computer vision, and NLP model training.", "INTERMEDIATE", "OFFICIAL_DOCS", "SKILL_SPECIFIC", "14 hours", "PyTorch.org", skillMap.get("pytorch"), null);

        addRes(list, "LangChain & LLM Application Development", "DOCS", "https://python.langchain.com/docs/get_started/introduction",
               "Official documentation for building LLM-powered chains, retrieval-augmented generation (RAG), and agentic workflows.", "ADVANCED", "OFFICIAL_DOCS", "SKILL_SPECIFIC", "10 hours", "LangChain", skillMap.get("langchain"), null);

        addRes(list, "Salesforce Trailhead: Developer Quick Start", "TUTORIAL", "https://trailhead.salesforce.com/",
               "Hands-on guided tutorials for Apex programming, triggers, SOQL queries, and Lightning Web Components.", "BEGINNER", "INTERACTIVE_PRACTICE", "SKILL_SPECIFIC", "12 hours", "Salesforce", skillMap.get("apex"), null);

        addRes(list, "HashiCorp Terraform Associate Guide", "DOCS", "https://developer.hashicorp.com/terraform/tutorials",
               "Learn declarative Infrastructure as Code (IaC), provisioning cloud resources on AWS/Azure, and state management.", "INTERMEDIATE", "OFFICIAL_DOCS", "SKILL_SPECIFIC", "8 hours", "HashiCorp", skillMap.get("terraform"), null);

        addRes(list, "Ethereum & Solidity Developer Documentation", "DOCS", "https://docs.soliditylang.org/",
               "Official Solidity language documentation covering smart contracts, gas optimization, events, and security patterns.", "ADVANCED", "OFFICIAL_DOCS", "SKILL_SPECIFIC", "12 hours", "SolidityLang", skillMap.get("solidity"), null);

        addRes(list, "System Design Primer by Donne Martin", "PRACTICE", "https://github.com/donnemartin/system-design-primer",
               "Comprehensive study guide covering scalability, latency vs throughput, CAP theorem, caching, and database sharding.", "ADVANCED", "GENERAL_FOUNDATION", "GENERAL_FOUNDATION", "25 hours", "GitHub Open Source", skillMap.get("system design"), null);

        resourceRepository.saveAll(list);
    }

    private void addRes(List<LearningResource> list, String title, String type, String url, String desc,
                        String diff, String cat, String scope, String estTime, String provider, Skill skill, Long careerId) {
        LearningResource r = new LearningResource(title, type, url, desc, diff, cat, scope, estTime, provider, skill, careerId);
        list.add(r);
    }

    private List<CareerData> getPredefinedCareers() {
        List<CareerData> list = new ArrayList<>();

        // =========================================================================
        // Sector 1: Software Engineering & Development
        // =========================================================================

        list.add(new CareerData(
            "Full Stack Developer",
            "Software Engineering & Development",
            "Web Development",
            "Build robust, production-grade end-to-end web applications handling modern UI workflows, server-side APIs, and database persistence.",
            "Architect client-side state, write RESTful backends, design normalized database schemas, and deploy containerized services.",
            "Junior Full Stack Engineer, Software Engineer I, Full Stack Web Developer",
            "0 - 3 Years",
            "AWS Certified Developer, Meta Full-Stack Engineer Certificate",
            "₹6,00,000 - ₹18,00,000 / year",
            "HTML/CSS/JS -> React/TypeScript -> Java/Spring Boot or Node.js -> PostgreSQL -> Docker -> CI/CD",
            "java,react,sql,spring boot,javascript,git,docker",
            "web development,software engineering,full stack",
            List.of(
                new SkillReq("React", "Intermediate", "HIGH"),
                new SkillReq("Java", "Intermediate", "HIGH"),
                new SkillReq("Spring Boot", "Intermediate", "HIGH"),
                new SkillReq("SQL", "Intermediate", "HIGH"),
                new SkillReq("JavaScript", "Intermediate", "HIGH"),
                new SkillReq("Git", "Intermediate", "HIGH"),
                new SkillReq("Docker", "Beginner", "MEDIUM"),
                new SkillReq("REST API", "Intermediate", "HIGH"),
                new SkillReq("PostgreSQL", "Intermediate", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Java Backend Engineer",
            "Software Engineering & Development",
            "Backend Engineering",
            "Design, implement, and maintain scalable, high-throughput enterprise backend microservices and transactional business logic.",
            "Develop resilient REST APIs, optimize database queries, implement asynchronous messaging, and ensure high system uptime.",
            "Java Developer, Backend Engineer, Software Engineer (Backend)",
            "0 - 3 Years",
            "Oracle Certified Professional: Java SE Developer, Spring Certified Professional",
            "₹6,50,000 - ₹19,00,000 / year",
            "Core Java (OOP, Collections, Multithreading) -> Spring Boot -> JPA/Hibernate -> PostgreSQL -> Redis -> Docker -> Kubernetes",
            "java,spring boot,sql,postgresql,rest api,git,docker",
            "backend development,system architecture,distributed systems",
            List.of(
                new SkillReq("Java", "Advanced", "HIGH"),
                new SkillReq("Spring Boot", "Intermediate", "HIGH"),
                new SkillReq("SQL", "Intermediate", "HIGH"),
                new SkillReq("PostgreSQL", "Intermediate", "HIGH"),
                new SkillReq("REST API", "Intermediate", "HIGH"),
                new SkillReq("Git", "Intermediate", "HIGH"),
                new SkillReq("Docker", "Beginner", "MEDIUM"),
                new SkillReq("Data Structures", "Intermediate", "HIGH"),
                new SkillReq("System Design", "Beginner", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Python Backend Developer",
            "Software Engineering & Development",
            "Backend Engineering",
            "Engineer rapid, asynchronous REST APIs, background task queues, and data-intensive services using Python, FastAPI, and Django.",
            "Build asynchronous endpoints, integrate ORMs, manage Redis caching layers, and implement microservice contracts.",
            "Python Developer, Backend Software Engineer, API Engineer",
            "0 - 3 Years",
            "PCEP / PCAP Python Certified Associate Programmer",
            "₹5,50,000 - ₹17,00,000 / year",
            "Python 3 (Asyncio, Typing) -> FastAPI/Django -> PostgreSQL -> Redis -> Docker -> CI/CD",
            "python,fastapi,django,sql,postgresql,docker,git,rest api",
            "backend development,api development,microservices",
            List.of(
                new SkillReq("Python", "Advanced", "HIGH"),
                new SkillReq("FastAPI", "Intermediate", "HIGH"),
                new SkillReq("SQL", "Intermediate", "HIGH"),
                new SkillReq("PostgreSQL", "Intermediate", "HIGH"),
                new SkillReq("REST API", "Intermediate", "HIGH"),
                new SkillReq("Docker", "Beginner", "MEDIUM"),
                new SkillReq("Git", "Intermediate", "HIGH")
            )
        ));

        list.add(new CareerData(
            "React Frontend Developer",
            "Software Engineering & Development",
            "Frontend Engineering",
            "Craft pixel-perfect, accessible, and high-performance client-side user interfaces with React, TypeScript, and modern styling libraries.",
            "Build reactive component hierarchies, integrate REST/GraphQL APIs, manage global state, and optimize Core Web Vitals.",
            "Frontend Engineer, React Developer, UI Engineer",
            "0 - 2 Years",
            "Meta Front-End Developer Professional Certificate",
            "₹5,50,000 - ₹16,00,000 / year",
            "HTML5/CSS3 -> Modern JavaScript (ES6+) -> TypeScript -> React.js -> Redux/Context -> Vite -> Jest",
            "react,javascript,typescript,html/css,git",
            "frontend development,user interface,web design",
            List.of(
                new SkillReq("React", "Advanced", "HIGH"),
                new SkillReq("JavaScript", "Advanced", "HIGH"),
                new SkillReq("TypeScript", "Intermediate", "HIGH"),
                new SkillReq("HTML/CSS", "Advanced", "HIGH"),
                new SkillReq("Git", "Intermediate", "HIGH"),
                new SkillReq("REST API", "Intermediate", "MEDIUM"),
                new SkillReq("Figma", "Beginner", "LOW")
            )
        ));

        list.add(new CareerData(
            "Next.js Full Stack Engineer",
            "Software Engineering & Development",
            "Modern Web Applications",
            "Build full-stack serverless web applications leveraging Next.js App Router, Server Components, and edge rendering.",
            "Implement SSR/SSG rendering patterns, architect server actions, design Prisma/PostgreSQL databases, and deploy to Vercel/AWS.",
            "Full Stack React Developer, Next.js Engineer, Modern Web Engineer",
            "0 - 3 Years",
            "AWS Certified Developer Associate, Meta Full-Stack Certificate",
            "₹6,50,000 - ₹19,00,000 / year",
            "TypeScript -> React -> Next.js -> Tailwind CSS -> PostgreSQL -> Edge Functions",
            "next.js,react,typescript,javascript,postgresql,git,rest api",
            "web development,serverless,full stack",
            List.of(
                new SkillReq("Next.js", "Intermediate", "HIGH"),
                new SkillReq("React", "Advanced", "HIGH"),
                new SkillReq("TypeScript", "Intermediate", "HIGH"),
                new SkillReq("PostgreSQL", "Intermediate", "MEDIUM"),
                new SkillReq("Git", "Intermediate", "HIGH"),
                new SkillReq("REST API", "Intermediate", "HIGH")
            )
        ));

        list.add(new CareerData(
            "Mobile Application Developer",
            "Software Engineering & Development",
            "Mobile Development",
            "Create responsive, fluid cross-platform or native mobile applications for Android and iOS using Flutter or modern mobile SDKs.",
            "Implement native device integrations (camera, GPS, biometrics), offline caching, smooth animations, and App Store publishing.",
            "Flutter Developer, Android Developer, iOS Engineer",
            "0 - 3 Years",
            "Google Associate Android Developer",
            "₹5,00,000 - ₹16,00,000 / year",
            "Dart/Flutter or Kotlin/Swift -> State Management -> REST APIs -> SQLite/Hive -> CI/CD Deployment to Play Store",
            "flutter,dart,javascript,git,rest api",
            "mobile development,android,ios,cross platform",
            List.of(
                new SkillReq("Flutter", "Intermediate", "HIGH"),
                new SkillReq("Dart", "Intermediate", "HIGH"),
                new SkillReq("Git", "Intermediate", "HIGH"),
                new SkillReq("REST API", "Intermediate", "HIGH"),
                new SkillReq("Problem Solving", "Intermediate", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Systems Software Engineer",
            "Software Engineering & Development",
            "Systems Programming",
            "Engineer high-performance low-level systems, runtime engines, distributed storage, and network protocol implementations in C++ and Go.",
            "Optimize memory usage, profile CPU caches, implement concurrency primitives, and build low-latency infrastructure.",
            "Systems Engineer, C++ Developer, Platform Engineer",
            "1 - 4 Years",
            "Linux Foundation Certified System Programmer",
            "₹8,00,000 - ₹24,00,000 / year",
            "C/C++ Fundamentals -> Computer Architecture -> Operating Systems -> Concurrent Systems -> Profiling Tools",
            "c++,go,linux,algorithms,git,data structures",
            "systems programming,low latency,operating systems",
            List.of(
                new SkillReq("C++", "Advanced", "HIGH"),
                new SkillReq("Linux", "Advanced", "HIGH"),
                new SkillReq("Algorithms", "Advanced", "HIGH"),
                new SkillReq("Data Structures", "Advanced", "HIGH"),
                new SkillReq("Git", "Intermediate", "HIGH")
            )
        ));

        list.add(new CareerData(
            "Blockchain Developer",
            "Software Engineering & Development",
            "Web3 & Decentralized Systems",
            "Architect and deploy decentralized applications (dApps), EVM smart contracts, and cryptographic protocols on Ethereum/Polygon.",
            "Author secure Solidity smart contracts, conduct static analysis with Slither, write Hardhat tests, and integrate Web3 wallets.",
            "Smart Contract Engineer, Web3 Developer, Solidity Engineer",
            "1 - 4 Years",
            "Certified Ethereum Developer, Blockchain Council Certified Solidity Expert",
            "₹8,00,000 - ₹25,00,000 / year",
            "Computer Science Basics -> Cryptography -> Solidity -> Hardhat/Foundry -> Web3.js/Ethers.js -> Smart Contract Auditing",
            "solidity,smart contracts,javascript,typescript,git,algorithms",
            "blockchain,web3,cryptography,decentralized finance",
            List.of(
                new SkillReq("Solidity", "Advanced", "HIGH"),
                new SkillReq("Smart Contracts", "Advanced", "HIGH"),
                new SkillReq("JavaScript", "Intermediate", "HIGH"),
                new SkillReq("Git", "Intermediate", "HIGH"),
                new SkillReq("Problem Solving", "Intermediate", "HIGH")
            )
        ));

        list.add(new CareerData(
            "Game Developer",
            "Software Engineering & Development",
            "Game Engine & Interactive Media",
            "Design and program interactive 2D/3D video games, physics simulations, graphics shaders, and multiplayer game networking.",
            "Implement gameplay mechanics in Unity (C#) or Unreal (C++), optimize framerates, manage asset pipelines, and profile GPU usage.",
            "Gameplay Programmer, Unity Developer, Game Systems Engineer",
            "0 - 3 Years",
            "Unity Certified Associate: Programmer",
            "₹5,00,000 - ₹16,00,000 / year",
            "Linear Algebra & 3D Math -> C++ or C# -> Unity / Unreal Engine -> Physics & Shaders -> Game AI & Optimization",
            "unity,c++,algorithms,data structures,problem solving",
            "game development,interactive 3d,gaming,graphics programming",
            List.of(
                new SkillReq("Unity", "Intermediate", "HIGH"),
                new SkillReq("C++", "Intermediate", "HIGH"),
                new SkillReq("Data Structures", "Intermediate", "HIGH"),
                new SkillReq("Algorithms", "Intermediate", "HIGH"),
                new SkillReq("Problem Solving", "Intermediate", "HIGH")
            )
        ));

        list.add(new CareerData(
            "Embedded Systems & IoT Engineer",
            "Software Engineering & Development",
            "Embedded Hardware & Firmware",
            "Develop deterministic real-time firmware for microcontrollers (ARM, ESP32, STM32) and IoT sensor telemetry networks.",
            "Write low-level C firmware, interface I2C/SPI/UART peripherals, optimize memory footprints, and connect to cloud IoT brokers.",
            "Firmware Engineer, Embedded Software Developer, IoT Systems Engineer",
            "0 - 3 Years",
            "Embedded Systems Engineering Certification",
            "₹5,50,000 - ₹17,00,000 / year",
            "C Programming -> Microcontroller Architecture -> RTOS (FreeRTOS) -> Embedded Protocols -> IoT Gateways & MQTT",
            "c,c++,linux,computer networks,operating systems,git",
            "embedded systems,iot,firmware,hardware programming",
            List.of(
                new SkillReq("C", "Advanced", "HIGH"),
                new SkillReq("Linux", "Intermediate", "HIGH"),
                new SkillReq("Operating Systems", "Intermediate", "HIGH"),
                new SkillReq("Computer Networks", "Intermediate", "MEDIUM"),
                new SkillReq("Problem Solving", "Intermediate", "HIGH")
            )
        ));

        // =========================================================================
        // Sector 2: Cloud Computing & DevOps
        // =========================================================================

        list.add(new CareerData(
            "DevOps Engineer",
            "Cloud Computing & DevOps",
            "Infrastructure & CI/CD",
            "Bridge software development and IT operations through automated build pipelines, infrastructure as code, and continuous deployment.",
            "Automate deployment pipelines with GitHub Actions/Jenkins, configure Docker and Kubernetes clusters, and monitor infrastructure.",
            "DevOps Engineer, Cloud Automation Engineer, Build & Release Engineer",
            "1 - 4 Years",
            "AWS Certified DevOps Engineer, Certified Kubernetes Administrator (CKA)",
            "₹7,00,000 - ₹22,00,000 / year",
            "Linux Basics -> Bash/Python -> Git -> Docker -> Kubernetes -> CI/CD -> Terraform -> AWS",
            "docker,kubernetes,aws,linux,git,ci/cd,bash/shell",
            "cloud infrastructure,devops,automation,containerization",
            List.of(
                new SkillReq("Docker", "Advanced", "HIGH"),
                new SkillReq("Kubernetes", "Intermediate", "HIGH"),
                new SkillReq("Linux", "Advanced", "HIGH"),
                new SkillReq("AWS", "Intermediate", "HIGH"),
                new SkillReq("Git", "Intermediate", "HIGH"),
                new SkillReq("CI/CD", "Intermediate", "HIGH"),
                new SkillReq("Bash/Shell", "Intermediate", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Cloud Solutions Architect",
            "Cloud Computing & DevOps",
            "Cloud Architecture",
            "Design highly available, cost-optimized, and resilient enterprise cloud infrastructure across public clouds like AWS, Azure, and GCP.",
            "Translate business requirements into scalable multi-region architectures, establish security policies, and lead cloud migration.",
            "Associate Cloud Architect, Cloud Engineer, Solutions Architect",
            "2 - 5 Years",
            "AWS Certified Solutions Architect Associate, Google Cloud Professional Architect",
            "₹9,00,000 - ₹26,00,000 / year",
            "Networking & OS -> AWS/Azure Services -> Infrastructure as Code -> Distributed Systems -> Security & Compliance",
            "aws,azure,linux,docker,system design,terraform",
            "cloud architecture,scalability,enterprise cloud",
            List.of(
                new SkillReq("AWS", "Advanced", "HIGH"),
                new SkillReq("Azure", "Intermediate", "MEDIUM"),
                new SkillReq("Linux", "Intermediate", "HIGH"),
                new SkillReq("System Design", "Advanced", "HIGH"),
                new SkillReq("Docker", "Intermediate", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Cloud Engineer",
            "Cloud Computing & DevOps",
            "Cloud Infrastructure & Administration",
            "Provision, maintain, and secure cloud environments across AWS and Azure, managing IAM, VPCs, compute instances, and storage.",
            "Configure cloud landing zones, provision infrastructure with Terraform, set up auto-scaling groups, and optimize monthly billing.",
            "Associate Cloud Engineer, AWS Cloud Practitioner, Cloud Operations Associate",
            "0 - 3 Years",
            "AWS Certified Solutions Architect Associate, Microsoft Azure Fundamentals (AZ-900)",
            "₹6,00,000 - ₹18,00,000 / year",
            "Networking -> Linux Basics -> AWS/Azure Fundamentals -> Terraform -> Monitoring & IAM Policies",
            "aws,azure,linux,terraform,bash/shell,git",
            "cloud computing,aws,azure,cloud infrastructure",
            List.of(
                new SkillReq("AWS", "Intermediate", "HIGH"),
                new SkillReq("Linux", "Intermediate", "HIGH"),
                new SkillReq("Terraform", "Intermediate", "HIGH"),
                new SkillReq("Computer Networks", "Intermediate", "MEDIUM"),
                new SkillReq("Git", "Intermediate", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Site Reliability Engineer",
            "Cloud Computing & DevOps",
            "Site Reliability & Observability",
            "Apply software engineering disciplines to operations to solve observability, fault tolerance, and incident management challenges at scale.",
            "Define SLIs/SLOs, automate incident mitigation, implement tracing with Prometheus/Grafana, and conduct post-mortems.",
            "SRE Engineer, Production Operations Engineer, Infrastructure Reliability Engineer",
            "1 - 4 Years",
            "Google Cloud Professional Cloud DevOps Engineer",
            "₹8,50,000 - ₹25,00,000 / year",
            "Linux Systems -> Python/Go -> Distributed Systems -> Monitoring & Alerting -> Chaos Engineering",
            "linux,python,docker,kubernetes,aws",
            "sre,observability,high availability,reliability",
            List.of(
                new SkillReq("Linux", "Advanced", "HIGH"),
                new SkillReq("Kubernetes", "Advanced", "HIGH"),
                new SkillReq("Python", "Intermediate", "HIGH"),
                new SkillReq("Docker", "Intermediate", "HIGH"),
                new SkillReq("AWS", "Intermediate", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Platform Engineer",
            "Cloud Computing & DevOps",
            "Internal Developer Platforms",
            "Build self-service internal developer platforms (IDPs), reducing cognitive load for product engineers shipping microservices.",
            "Design Kubernetes operators, standardize CI/CD templates, manage service meshes (Istio), and automate developer environments.",
            "Infrastructure Platform Engineer, Kubernetes Platform Specialist, Cloud Platform Engineer",
            "1 - 4 Years",
            "Certified Kubernetes Administrator (CKA), CKS (Security Specialist)",
            "₹8,50,000 - ₹24,00,000 / year",
            "Kubernetes Internals -> Go Programming -> Terraform -> Helm -> Service Mesh -> Developer Portals",
            "kubernetes,docker,go,terraform,linux,ci/cd",
            "platform engineering,internal developer platforms,kubernetes",
            List.of(
                new SkillReq("Kubernetes", "Advanced", "HIGH"),
                new SkillReq("Docker", "Advanced", "HIGH"),
                new SkillReq("Linux", "Advanced", "HIGH"),
                new SkillReq("Go", "Intermediate", "HIGH"),
                new SkillReq("Terraform", "Intermediate", "HIGH"),
                new SkillReq("CI/CD", "Intermediate", "HIGH")
            )
        ));

        list.add(new CareerData(
            "DevSecOps Engineer",
            "Cloud Computing & DevOps",
            "Security Automation in Pipelines",
            "Embed continuous automated security scanning (SAST/DAST/SCA), vulnerability remediation, and compliance checks directly into CI/CD pipelines.",
            "Integrate SonarQube, Trivy, and Snyk into build pipelines, manage container signing, and enforce least-privilege cloud IAM.",
            "Security Automation Engineer, DevSecOps Specialist, Pipeline Security Engineer",
            "1 - 4 Years",
            "Certified DevSecOps Professional (CDP), AWS Certified Security Specialty",
            "₹8,00,000 - ₹24,00,000 / year",
            "DevOps Workflows -> Software Security Principles -> SAST/DAST Tools -> Container Security -> Policy as Code",
            "devsecops,docker,kubernetes,ci/cd,linux,cybersecurity fundamentals",
            "devsecops,security automation,pipeline security,container security",
            List.of(
                new SkillReq("DevSecOps", "Intermediate", "HIGH"),
                new SkillReq("CI/CD", "Advanced", "HIGH"),
                new SkillReq("Docker", "Intermediate", "HIGH"),
                new SkillReq("Linux", "Intermediate", "HIGH"),
                new SkillReq("Cybersecurity Fundamentals", "Intermediate", "HIGH")
            )
        ));

        // =========================================================================
        // Sector 3: Data Science & Artificial Intelligence
        // =========================================================================

        list.add(new CareerData(
            "Data Analyst",
            "Data Science & Artificial Intelligence",
            "Business Intelligence & Analytics",
            "Transform raw transactional data into actionable business dashboards, insights, KPI forecasts, and statistical reports.",
            "Write complex SQL queries, build dashboards in PowerBI/Tableau, clean data in Python (pandas), and present insights to stakeholders.",
            "Junior Data Analyst, Business Intelligence Analyst, Analytics Consultant",
            "0 - 2 Years",
            "Google Data Analytics Professional Certificate, Microsoft Power BI Certified",
            "₹4,50,000 - ₹14,00,000 / year",
            "Advanced Excel -> SQL & Relational Databases -> Python (Pandas/Matplotlib) -> Tableau/PowerBI -> Business Communication",
            "sql,python,postgresql,power bi,communication",
            "data analytics,business intelligence,data insights",
            List.of(
                new SkillReq("SQL", "Advanced", "HIGH"),
                new SkillReq("Python", "Intermediate", "HIGH"),
                new SkillReq("Power BI", "Intermediate", "HIGH"),
                new SkillReq("PostgreSQL", "Intermediate", "MEDIUM"),
                new SkillReq("Communication", "Intermediate", "HIGH"),
                new SkillReq("Problem Solving", "Intermediate", "HIGH")
            )
        ));

        list.add(new CareerData(
            "Data Scientist",
            "Data Science & Artificial Intelligence",
            "Advanced Analytics & Research",
            "Formulate mathematical and predictive models, test statistical hypotheses, and uncover hidden behavioral patterns from massive datasets.",
            "Conduct exploratory data analysis, run A/B testing frameworks, build classification/clustering algorithms, and present strategic recommendations.",
            "Associate Data Scientist, Quantitative Analyst, Research Data Scientist",
            "1 - 4 Years",
            "IBM Data Science Professional Certificate",
            "₹7,50,000 - ₹23,00,000 / year",
            "Probability & Statistics -> Advanced Python/R -> Exploratory Analysis -> Supervised/Unsupervised Learning -> Business Case Studies",
            "python,sql,machine learning,problem solving,analytical thinking",
            "data science,statistical modeling,predictive analytics",
            List.of(
                new SkillReq("Python", "Advanced", "HIGH"),
                new SkillReq("SQL", "Advanced", "HIGH"),
                new SkillReq("Machine Learning", "Intermediate", "HIGH"),
                new SkillReq("Problem Solving", "Advanced", "HIGH"),
                new SkillReq("Communication", "Intermediate", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Machine Learning Engineer",
            "Data Science & Artificial Intelligence",
            "AI & Machine Learning",
            "Build, train, evaluate, and deploy predictive statistical machine learning models and neural networks into live production applications.",
            "Preprocess large datasets, train models with scikit-learn and PyTorch, deploy model endpoints via FastAPI, and monitor model drift.",
            "Junior ML Engineer, AI Engineer, Applied Machine Learning Specialist",
            "1 - 4 Years",
            "TensorFlow Developer Certificate, AWS Certified Machine Learning Specialty",
            "₹8,00,000 - ₹24,00,000 / year",
            "Python -> Linear Algebra & Calculus -> Scikit-Learn -> PyTorch/TensorFlow -> MLOps & Model Deployment -> Docker",
            "python,machine learning,pytorch,sql,docker,algorithms",
            "machine learning,artificial intelligence,deep learning,predictive modeling",
            List.of(
                new SkillReq("Python", "Advanced", "HIGH"),
                new SkillReq("Machine Learning", "Advanced", "HIGH"),
                new SkillReq("PyTorch", "Intermediate", "HIGH"),
                new SkillReq("SQL", "Intermediate", "HIGH"),
                new SkillReq("Algorithms", "Intermediate", "HIGH"),
                new SkillReq("Docker", "Intermediate", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "AI Engineer",
            "Data Science & Artificial Intelligence",
            "Applied Artificial Intelligence",
            "Develop and integrate computer vision, natural language processing, and deep learning architectures into intelligent product features.",
            "Fine-tune vision transformers, implement speech recognition models, build multi-modal embeddings, and optimize inference latency on GPUs.",
            "Applied AI Specialist, Deep Learning Engineer, Cognitive Solutions Developer",
            "1 - 4 Years",
            "NVIDIA Deep Learning Institute Certificate, Microsoft Certified Azure AI Engineer",
            "₹8,50,000 - ₹26,00,000 / year",
            "Python -> Deep Learning Mathematics -> PyTorch -> Computer Vision (OpenCV) -> NLP -> TensorRT / GPU Optimization",
            "python,deep learning,pytorch,machine learning,algorithms,docker",
            "artificial intelligence,deep learning,computer vision,nlp",
            List.of(
                new SkillReq("Python", "Advanced", "HIGH"),
                new SkillReq("Deep Learning", "Advanced", "HIGH"),
                new SkillReq("PyTorch", "Advanced", "HIGH"),
                new SkillReq("Machine Learning", "Intermediate", "HIGH"),
                new SkillReq("Algorithms", "Intermediate", "HIGH")
            )
        ));

        list.add(new CareerData(
            "Generative AI Engineer",
            "Data Science & Artificial Intelligence",
            "Foundation Models & LLM Apps",
            "Architect and implement Retrieval-Augmented Generation (RAG) systems, autonomous agentic loops, and custom LLM workflows.",
            "Design prompt architectures, manage vector databases (Chroma/Pinecone), evaluate LLM halluncination metrics, and fine-tune open-weights models.",
            "LLM Engineer, GenAI Application Developer, Cognitive AI Engineer",
            "0 - 3 Years",
            "DeepLearning.AI Generative AI Specialty, Google Cloud Generative AI Certificate",
            "₹9,00,000 - ₹28,00,000 / year",
            "Python -> Prompt Engineering -> LangChain/LlamaIndex -> Vector Databases -> Embeddings & RAG -> Fine-Tuning (LoRA)",
            "generative ai & llms,langchain,python,prompt engineering,vector databases,fastapi",
            "generative ai,llms,rag,prompt engineering,artificial intelligence",
            List.of(
                new SkillReq("Generative AI & LLMs", "Advanced", "HIGH"),
                new SkillReq("Python", "Advanced", "HIGH"),
                new SkillReq("LangChain", "Intermediate", "HIGH"),
                new SkillReq("Vector Databases", "Intermediate", "HIGH"),
                new SkillReq("Prompt Engineering", "Advanced", "HIGH"),
                new SkillReq("FastAPI", "Intermediate", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Big Data Engineer",
            "Data Science & Artificial Intelligence",
            "Data Pipelines & Distributed Computing",
            "Design, construct, test, and maintain massive distributed data pipelines processing terabytes of streaming and batch information.",
            "Write Apache Spark jobs, orchestrate Kafka streaming topics, optimize Hive/Parquet data lakes, and build resilient ETL pipelines.",
            "Data Pipeline Engineer, Hadoop Developer, Data Platform Engineer",
            "1 - 4 Years",
            "Databricks Certified Data Engineer, Cloudera Certified Associate Data Analyst",
            "₹8,00,000 - ₹24,00,000 / year",
            "Java/Scala/Python -> SQL Mastery -> Hadoop Ecosystem -> Apache Spark -> Kafka Streaming -> Cloud Data Warehouses",
            "spark,kafka,sql,python,etl & data pipelines,postgresql",
            "big data,data engineering,distributed systems,streaming data",
            List.of(
                new SkillReq("Spark", "Advanced", "HIGH"),
                new SkillReq("Kafka", "Intermediate", "HIGH"),
                new SkillReq("SQL", "Advanced", "HIGH"),
                new SkillReq("Python", "Intermediate", "HIGH"),
                new SkillReq("ETL & Data Pipelines", "Advanced", "HIGH"),
                new SkillReq("PostgreSQL", "Intermediate", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Business Intelligence (BI) Developer",
            "Data Science & Artificial Intelligence",
            "Enterprise Reporting & Data Warehousing",
            "Design, build, and deploy enterprise BI reporting systems, star-schema data models, and executive data visual dashboards.",
            "Model dimensional schemas, write DAX calculations in Power BI, author Tableau workbooks, and automate data refresh pipelines.",
            "BI Engineer, Reporting Analyst, Data Warehouse Developer",
            "0 - 3 Years",
            "Microsoft Certified: Power BI Data Analyst Associate (PL-300)",
            "₹5,00,000 - ₹15,00,000 / year",
            "Relational SQL -> Dimensional Modeling (Kimball) -> DAX/M Formulae -> Power BI / Tableau -> Storytelling with Data",
            "power bi,tableau,sql,postgresql,etl & data pipelines,communication",
            "business intelligence,reporting,dashboards,data visualization",
            List.of(
                new SkillReq("Power BI", "Advanced", "HIGH"),
                new SkillReq("SQL", "Advanced", "HIGH"),
                new SkillReq("Tableau", "Intermediate", "MEDIUM"),
                new SkillReq("Communication", "Intermediate", "HIGH"),
                new SkillReq("Problem Solving", "Intermediate", "HIGH")
            )
        ));

        // =========================================================================
        // Sector 4: Cybersecurity & Information Assurance
        // =========================================================================

        list.add(new CareerData(
            "Cybersecurity Analyst",
            "Cybersecurity & Information Assurance",
            "Security Operations & Defense",
            "Protect enterprise networks, servers, and sensitive data from cyber threats, unauthorized intrusion, and malware attacks.",
            "Monitor SIEM logs, respond to security incidents, perform vulnerability assessments, and enforce access control policies.",
            "SOC Analyst Tier 1, Information Security Associate, Security Analyst",
            "0 - 3 Years",
            "CompTIA Security+, Certified Ethical Hacker (CEH)",
            "₹5,50,000 - ₹17,00,000 / year",
            "Computer Networks (TCP/IP) -> Linux Administration -> Threat Analysis -> SIEM Tools -> Network Defense & Cryptography",
            "cybersecurity fundamentals,linux,bash/shell,computer networks,git",
            "cybersecurity,network security,ethical hacking,threat intelligence",
            List.of(
                new SkillReq("Cybersecurity Fundamentals", "Advanced", "HIGH"),
                new SkillReq("Linux", "Intermediate", "HIGH"),
                new SkillReq("Computer Networks", "Intermediate", "HIGH"),
                new SkillReq("Bash/Shell", "Intermediate", "MEDIUM"),
                new SkillReq("Problem Solving", "Intermediate", "HIGH")
            )
        ));

        list.add(new CareerData(
            "Penetration Tester",
            "Cybersecurity & Information Assurance",
            "Offensive Security & Red Teaming",
            "Simulate adversarial cyber-attacks against web applications, APIs, and infrastructure to detect and patch security flaws before malicious exploitation.",
            "Perform vulnerability scanning, test OWASP Top 10 vulnerabilities, conduct privilege escalation, and author remediation reports.",
            "Ethical Hacker, Vulnerability Assessment Analyst, Red Team Associate",
            "1 - 4 Years",
            "Offensive Security Certified Professional (OSCP), eLearnSecurity Junior Penetration Tester (eJPT)",
            "₹7,50,000 - ₹22,00,000 / year",
            "Web Fundamentals (HTTP/HTML/JS) -> Network Protocols -> Kali Linux & Metasploit -> OWASP Top 10 -> Exploit Development",
            "cybersecurity fundamentals,linux,python,metasploit,bash/shell",
            "penetration testing,offensive security,ethical hacking,red teaming",
            List.of(
                new SkillReq("Cybersecurity Fundamentals", "Advanced", "HIGH"),
                new SkillReq("Linux", "Advanced", "HIGH"),
                new SkillReq("Python", "Intermediate", "HIGH"),
                new SkillReq("Metasploit", "Intermediate", "HIGH"),
                new SkillReq("Problem Solving", "Advanced", "HIGH")
            )
        ));

        list.add(new CareerData(
            "Security Engineer",
            "Cybersecurity & Information Assurance",
            "Cloud Security & Infrastructure Hardening",
            "Engineer automated security defenses, IAM identity boundaries, encryption standards, and threat prevention systems across cloud workloads.",
            "Implement zero-trust network policies, configure Web Application Firewalls (WAF), enforce secret management (Vault), and conduct risk reviews.",
            "Information Security Engineer, Cloud Security Specialist, Cyber Defense Engineer",
            "1 - 4 Years",
            "AWS Certified Security Specialty, CompTIA CySA+",
            "₹7,50,000 - ₹23,00,000 / year",
            "Cloud Computing (AWS/Azure) -> IAM & Cryptography -> Network Firewalls -> Vulnerability Hardening -> Security Automation",
            "cybersecurity fundamentals,aws,linux,devsecops,python",
            "security engineering,cloud security,iam,encryption",
            List.of(
                new SkillReq("Cybersecurity Fundamentals", "Advanced", "HIGH"),
                new SkillReq("AWS", "Intermediate", "HIGH"),
                new SkillReq("Linux", "Intermediate", "HIGH"),
                new SkillReq("DevSecOps", "Intermediate", "MEDIUM"),
                new SkillReq("Python", "Intermediate", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Network Security Engineer",
            "Cybersecurity & Information Assurance",
            "Network Defense & Perimeter Security",
            "Safeguard enterprise communications, VPN conduits, firewalls, and ingress points against distributed attacks and intrusion attempts.",
            "Configure Cisco/Palo Alto next-gen firewalls, analyze packets with Wireshark, establish IPsec/SSL VPNs, and mitigate DDoS assaults.",
            "Perimeter Security Engineer, Firewall Administrator, Network Defense Specialist",
            "1 - 4 Years",
            "Cisco Certified Network Associate (CCNA Security), Fortinet NSE 4",
            "₹6,50,000 - ₹20,00,000 / year",
            "TCP/IP & OSI Model -> Routing & Switching -> Next-Gen Firewalls -> Wireshark Deep Packet Inspection -> Intrusion Prevention (IPS)",
            "computer networks,wireshark,cybersecurity fundamentals,linux",
            "network security,firewalls,vpn,packet analysis,infosec",
            List.of(
                new SkillReq("Computer Networks", "Advanced", "HIGH"),
                new SkillReq("Wireshark", "Intermediate", "HIGH"),
                new SkillReq("Cybersecurity Fundamentals", "Advanced", "HIGH"),
                new SkillReq("Linux", "Intermediate", "HIGH"),
                new SkillReq("Problem Solving", "Intermediate", "HIGH")
            )
        ));

        list.add(new CareerData(
            "Information Security Officer",
            "Cybersecurity & Information Assurance",
            "Governance, Risk & Compliance (GRC)",
            "Formulate and enforce organizational cybersecurity policies, regulatory compliance (ISO 27001, GDPR, SOC 2), and incident readiness plans.",
            "Conduct vendor security assessments, orchestrate disaster recovery drills, coordinate external audits, and train staff on cyber hygiene.",
            "IT Compliance Analyst, GRC Specialist, Information Security Consultant",
            "1 - 4 Years",
            "CompTIA Security+, CISA (Certified Information Systems Auditor)",
            "₹6,50,000 - ₹21,00,000 / year",
            "Security Frameworks (NIST, ISO) -> Risk Management Methodologies -> Audit Procedures -> Incident Response Planning -> Executive Reporting",
            "cybersecurity fundamentals,communication,leadership,agile/scrum",
            "grc,compliance,information security,risk management",
            List.of(
                new SkillReq("Cybersecurity Fundamentals", "Intermediate", "HIGH"),
                new SkillReq("Communication", "Advanced", "HIGH"),
                new SkillReq("Leadership", "Intermediate", "HIGH"),
                new SkillReq("Problem Solving", "Intermediate", "HIGH")
            )
        ));

        // =========================================================================
        // Sector 5: IT Infrastructure & Systems Administration
        // =========================================================================

        list.add(new CareerData(
            "Systems Administrator",
            "IT Infrastructure & Systems Administration",
            "Enterprise Server Management",
            "Administer on-premises and virtualized Linux/Windows server environments, ensure uptime, user management, and disaster recovery.",
            "Manage user accounts via Active Directory/LDAP, monitor server loads, patch operating systems, and manage storage backups.",
            "Junior SysAdmin, Server Support Engineer, Linux Administrator",
            "0 - 3 Years",
            "Red Hat Certified System Administrator (RHCSA), CompTIA Linux+",
            "₹4,00,000 - ₹12,00,000 / year",
            "Linux / Windows Server OS -> Bash/PowerShell Scripting -> Networking -> Virtualization -> Backup & Recovery",
            "linux,bash/shell,git,communication",
            "systems administration,it infrastructure,server management",
            List.of(
                new SkillReq("Linux", "Advanced", "HIGH"),
                new SkillReq("Bash/Shell", "Intermediate", "HIGH"),
                new SkillReq("Problem Solving", "Intermediate", "HIGH"),
                new SkillReq("Communication", "Intermediate", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Database Administrator",
            "IT Infrastructure & Systems Administration",
            "Database Operations & Performance",
            "Install, configure, safeguard, and tune relational and NoSQL database management engines for optimal throughput and zero data loss.",
            "Configure master-replica clustering, manage transaction WAL logs, execute point-in-time recoveries, and tune query plans.",
            "Junior DBA, Database Support Specialist, Data Infrastructure Engineer",
            "1 - 4 Years",
            "Oracle Database Certified Associate, PostgreSQL Certified Professional",
            "₹6,00,000 - ₹18,00,000 / year",
            "Relational Architecture -> SQL & PL/pgSQL -> Storage & Memory Tuning -> High Availability & Replication -> Security Auditing",
            "sql,postgresql,mysql,linux,bash/shell",
            "database administration,performance tuning,replication,disaster recovery",
            List.of(
                new SkillReq("SQL", "Advanced", "HIGH"),
                new SkillReq("PostgreSQL", "Advanced", "HIGH"),
                new SkillReq("Linux", "Intermediate", "HIGH"),
                new SkillReq("Bash/Shell", "Intermediate", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Network Engineer",
            "IT Infrastructure & Systems Administration",
            "Enterprise Networking & Routing",
            "Architect, deploy, configure, and troubleshoot enterprise LAN/WAN networks, routers, switches, and wireless access infrastructures.",
            "Configure VLANs, routing protocols (BGP/OSPF), DNS/DHCP servers, monitor bandwidth with SNMP, and troubleshoot packet dropouts.",
            "Network Administrator, Junior Network Engineer, Cisco Support Associate",
            "0 - 3 Years",
            "Cisco Certified Network Associate (CCNA), CompTIA Network+",
            "₹4,50,000 - ₹14,00,000 / year",
            "OSI Model & TCP/IP -> Subnetting -> Cisco IOS Configuration -> Routing (OSPF/BGP) -> Wireless & SD-WAN",
            "computer networks,wireshark,linux,bash/shell,problem solving",
            "networking,routing,switching,cisco,telecommunications",
            List.of(
                new SkillReq("Computer Networks", "Advanced", "HIGH"),
                new SkillReq("Wireshark", "Intermediate", "HIGH"),
                new SkillReq("Linux", "Intermediate", "MEDIUM"),
                new SkillReq("Problem Solving", "Intermediate", "HIGH")
            )
        ));

        // =========================================================================
        // Sector 6: Quality Assurance & Software Testing
        // =========================================================================

        list.add(new CareerData(
            "QA Automation Engineer",
            "Quality Assurance & Testing",
            "Automated Testing & Quality",
            "Develop automated test suites to ensure software stability, prevent regression bugs, and validate business workflows in CI/CD.",
            "Write end-to-end automation scripts with Selenium/Cypress, build API test suites with Postman, and integrate tests in pipeline.",
            "SDET (Software Development Engineer in Test), Test Automation Engineer",
            "0 - 3 Years",
            "ISTQB Foundation Level, Certified Selenium Automation Tester",
            "₹4,50,000 - ₹14,00,000 / year",
            "Software Testing Fundamentals -> Java or Python -> Selenium/Playwright -> REST API Testing -> CI/CD Integration",
            "java,python,selenium,postman,git,ci/cd",
            "software testing,quality assurance,test automation",
            List.of(
                new SkillReq("Selenium", "Advanced", "HIGH"),
                new SkillReq("Java", "Intermediate", "HIGH"),
                new SkillReq("Postman", "Intermediate", "HIGH"),
                new SkillReq("Git", "Intermediate", "MEDIUM"),
                new SkillReq("CI/CD", "Beginner", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Performance & Security Test Engineer",
            "Quality Assurance & Testing",
            "Non-Functional & Stress Testing",
            "Subject high-volume applications to rigorous load, endurance, stress, and security checks to guarantee latency SLA adherence.",
            "Author JMeter test plans simulating thousands of concurrent threads, analyze CPU/thread contention, and execute API security audits.",
            "Performance Engineer, Load Testing Specialist, Non-Functional Test Engineer",
            "1 - 4 Years",
            "Certified Performance Tester (CPT), ISTQB Advanced Level Test Automation",
            "₹6,00,000 - ₹18,00,000 / year",
            "Performance Metrics -> Apache JMeter -> Thread Modeling & Load Injection -> APM Diagnostics -> Bottleneck Resolution",
            "jmeter,postman,rest api,linux,java,problem solving",
            "performance testing,load testing,jmeter,stress testing",
            List.of(
                new SkillReq("JMeter", "Advanced", "HIGH"),
                new SkillReq("Postman", "Intermediate", "HIGH"),
                new SkillReq("REST API", "Intermediate", "HIGH"),
                new SkillReq("Linux", "Intermediate", "MEDIUM"),
                new SkillReq("Problem Solving", "Intermediate", "HIGH")
            )
        ));

        // =========================================================================
        // Sector 7: UI/UX & Product Design
        // =========================================================================

        list.add(new CareerData(
            "UI/UX Designer",
            "UI/UX & Product Design",
            "User Interface & Experience",
            "Conduct user research, design wireframes, build high-fidelity interactive prototypes, and create scalable design systems.",
            "Interview users, conduct usability audits, produce responsive Figma designs, create design tokens, and collaborate with developers.",
            "Junior Product Designer, UX/UI Associate, Interaction Designer",
            "0 - 3 Years",
            "Google UX Design Professional Certificate",
            "₹4,50,000 - ₹15,00,000 / year",
            "Design Thinking & User Research -> Information Architecture -> Wireframing -> Figma Mastery -> Prototyping -> Developer Handoff",
            "figma,html/css,communication",
            "ui design,ux research,product design,wireframing",
            List.of(
                new SkillReq("Figma", "Advanced", "HIGH"),
                new SkillReq("HTML/CSS", "Intermediate", "MEDIUM"),
                new SkillReq("Communication", "Advanced", "HIGH")
            )
        ));

        list.add(new CareerData(
            "Product Designer",
            "UI/UX & Product Design",
            "End-to-End Product Experience",
            "Synthesize business strategy, technical feasibility, and human psychology to craft cohesive digital products across web and mobile.",
            "Map customer journey funnels, facilitate design sprints, build interactive prototypes, and track user adoption metrics.",
            "Experience Architect, Lead UI/UX Designer, Design Strategist",
            "1 - 4 Years",
            "Nielsen Norman Group UX Master Certified, Interaction Design Foundation Certificate",
            "₹6,50,000 - ₹20,00,000 / year",
            "Customer Journey Mapping -> Figma Design Systems -> Quantitative User Testing -> Product Strategy -> Cross-functional Leadership",
            "figma,communication,leadership,problem solving",
            "product design,design systems,ux strategy,design thinking",
            List.of(
                new SkillReq("Figma", "Advanced", "HIGH"),
                new SkillReq("Communication", "Advanced", "HIGH"),
                new SkillReq("Problem Solving", "Intermediate", "HIGH"),
                new SkillReq("Leadership", "Beginner", "MEDIUM")
            )
        ));

        // =========================================================================
        // Sector 8: Enterprise Applications & IT Management
        // =========================================================================

        list.add(new CareerData(
            "Salesforce Developer",
            "Enterprise Applications & Management",
            "CRM Platform Development",
            "Customize and extend Salesforce CRM cloud applications using Apex backend classes, Lightning Web Components (LWC), and REST APIs.",
            "Write SOQL queries, develop trigger handlers, configure workflow flows, and integrate Salesforce with external ERP systems.",
            "Salesforce Engineer, Apex Developer, Cloud CRM Specialist",
            "0 - 3 Years",
            "Salesforce Certified Platform Developer I (PDI), Administrator (ADM-201)",
            "₹6,00,000 - ₹18,00,000 / year",
            "Salesforce CRM Basics -> SOQL/SOSL -> Apex Programming -> Lightning Web Components -> Integration APIs",
            "apex,salesforce crm,javascript,sql,rest api,git",
            "salesforce,crm,apex,enterprise software,cloud solutions",
            List.of(
                new SkillReq("Apex", "Advanced", "HIGH"),
                new SkillReq("Salesforce CRM", "Advanced", "HIGH"),
                new SkillReq("JavaScript", "Intermediate", "HIGH"),
                new SkillReq("SQL", "Intermediate", "HIGH"),
                new SkillReq("REST API", "Intermediate", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "SAP Consultant",
            "Enterprise Applications & Management",
            "Enterprise Resource Planning (ERP)",
            "Configure, customize, and implement SAP S/4HANA enterprise modules, automating financial, supply chain, and HR business processes.",
            "Develop ABAP reports and extensions, configure SAP customizing tables (SPRO), map business blueprints, and train corporate users.",
            "SAP Functional Consultant, Associate SAP Technical Specialist, ABAP Developer",
            "1 - 4 Years",
            "SAP Certified Associate: SAP S/4HANA, SAP Certified Development Associate - ABAP",
            "₹6,50,000 - ₹20,00,000 / year",
            "Business Process Mapping -> SAP S/4HANA Navigation -> ABAP Programming -> SPRO Configuration -> Data Migration (LSMW)",
            "sap s/4hana,abap,erp systems,sql,communication",
            "sap,erp,enterprise resource planning,abap,business consulting",
            List.of(
                new SkillReq("SAP S/4HANA", "Advanced", "HIGH"),
                new SkillReq("ABAP", "Intermediate", "HIGH"),
                new SkillReq("ERP Systems", "Advanced", "HIGH"),
                new SkillReq("SQL", "Intermediate", "MEDIUM"),
                new SkillReq("Communication", "Intermediate", "HIGH")
            )
        ));

        list.add(new CareerData(
            "ERP Consultant",
            "Enterprise Applications & Management",
            "Business Process & Systems Integration",
            "Guide enterprises through the selection, customization, and rollout of end-to-end Enterprise Resource Planning software suites.",
            "Audit departmental operations, formulate functional design documents (FDD), configure business rules, and oversee user acceptance testing.",
            "ERP Analyst, Business Solutions Consultant, Oracle ERP Specialist",
            "1 - 4 Years",
            "Oracle Certified Associate, PMI Professional in Business Analysis (PMI-PBA)",
            "₹6,00,000 - ₹19,00,000 / year",
            "Enterprise Business Cycles -> ERP Configuration -> SQL Reporting -> Requirement Engineering -> Change Management",
            "erp systems,sql,communication,problem solving,leadership",
            "erp,business analysis,process optimization,enterprise consulting",
            List.of(
                new SkillReq("ERP Systems", "Advanced", "HIGH"),
                new SkillReq("SQL", "Intermediate", "HIGH"),
                new SkillReq("Communication", "Advanced", "HIGH"),
                new SkillReq("Problem Solving", "Intermediate", "HIGH"),
                new SkillReq("Leadership", "Beginner", "MEDIUM")
            )
        ));

        list.add(new CareerData(
            "Technical Product Manager",
            "Enterprise Applications & Management",
            "Product Strategy & Engineering",
            "Lead cross-functional engineering and design squads to define product roadmaps, requirements (PRDs), and deliver business value.",
            "Define sprint goals, write user stories in Jira, prioritize engineering backlogs, analyze user analytics, and run Agile ceremonies.",
            "Associate Product Manager (APM), Technical PM, Product Owner",
            "1 - 4 Years",
            "Certified Scrum Product Owner (CSPO), Pragmatic Institute Product Certified",
            "₹8,00,000 - ₹25,00,000 / year",
            "Agile/Scrum Fundamentals -> User Stories & PRDs -> Technical Architecture Basics -> Product Analytics -> Stakeholder Communication",
            "agile/scrum,jira,communication,leadership",
            "product management,agile leadership,strategy",
            List.of(
                new SkillReq("Agile/Scrum", "Advanced", "HIGH"),
                new SkillReq("Jira", "Intermediate", "HIGH"),
                new SkillReq("Communication", "Advanced", "HIGH"),
                new SkillReq("Leadership", "Intermediate", "HIGH")
            )
        ));

        list.add(new CareerData(
            "Scrum Master",
            "Enterprise Applications & Management",
            "Agile Coaching & Delivery",
            "Facilitate Agile delivery frameworks, remove engineering impediments, conduct retrospectives, and coach cross-functional squads.",
            "Organize sprint planning, track burndown charts, foster psychological safety, and ensure engineering flow.",
            "Agile Coach, Scrum Master, Delivery Lead",
            "1 - 4 Years",
            "Professional Scrum Master (PSM I), Certified ScrumMaster (CSM)",
            "₹7,00,000 - ₹20,00,000 / year",
            "Scrum Guide & Agile Manifesto -> Facilitation & Conflict Resolution -> Jira/Confluence Metrics -> Scaling Frameworks (SAFe)",
            "agile/scrum,jira,communication,teamwork",
            "agile delivery,scrum master,servant leadership",
            List.of(
                new SkillReq("Agile/Scrum", "Advanced", "HIGH"),
                new SkillReq("Jira", "Advanced", "HIGH"),
                new SkillReq("Communication", "Advanced", "HIGH"),
                new SkillReq("Teamwork", "Advanced", "HIGH")
            )
        ));

        return list;
    }

    private static class CareerData {
        String title;
        String sector;
        String domain;
        String description;
        String whatTheyDo;
        String commonJobTitles;
        String experienceLevel;
        String certifications;
        String salaryRange;
        String learningPathSummary;
        String requiredSkills;
        String requiredInterests;
        List<SkillReq> skills;

        public CareerData(String title, String sector, String domain, String description,
                          String whatTheyDo, String commonJobTitles, String experienceLevel,
                          String certifications, String salaryRange, String learningPathSummary,
                          String requiredSkills, String requiredInterests, List<SkillReq> skills) {
            this.title = title;
            this.sector = sector;
            this.domain = domain;
            this.description = description;
            this.whatTheyDo = whatTheyDo;
            this.commonJobTitles = commonJobTitles;
            this.experienceLevel = experienceLevel;
            this.certifications = certifications;
            this.salaryRange = salaryRange;
            this.learningPathSummary = learningPathSummary;
            this.requiredSkills = requiredSkills;
            this.requiredInterests = requiredInterests;
            this.skills = skills;
        }
    }

    private static class SkillReq {
        String name;
        String requiredLevel;
        String importance;

        public SkillReq(String name, String requiredLevel, String importance) {
            this.name = name;
            this.requiredLevel = requiredLevel;
            this.importance = importance;
        }
    }
}
