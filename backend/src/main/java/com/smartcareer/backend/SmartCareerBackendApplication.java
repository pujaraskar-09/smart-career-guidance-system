package com.smartcareer.backend;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.Role;
import com.smartcareer.backend.entity.Skill;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.CareerRepository;
import com.smartcareer.backend.repository.SkillRepository;
import com.smartcareer.backend.repository.StudentRepository;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class SmartCareerBackendApplication {

    public static void main(String[] args) {
        loadDotenvIfPresent();
        SpringApplication.run(
                SmartCareerBackendApplication.class,
                args
        );
    }

    private static void loadDotenvIfPresent() {
        List<Path> candidatePaths = List.of(
                Paths.get(".env"),
                Paths.get("../.env"),
                Paths.get("backend/.env"),
                Paths.get("application-local.properties"),
                Paths.get("../application-local.properties"),
                Paths.get("backend/application-local.properties")
        );
        for (Path p : candidatePaths) {
            if (Files.exists(p) && Files.isRegularFile(p)) {
                try {
                    List<String> lines = Files.readAllLines(p, StandardCharsets.UTF_8);
                    for (String line : lines) {
                        String trimmed = line.trim();
                        if (trimmed.isEmpty() || trimmed.startsWith("#") || trimmed.startsWith("!")) {
                            continue;
                        }
                        int eq = trimmed.indexOf('=');
                        if (eq > 0) {
                            String key = trimmed.substring(0, eq).trim();
                            String val = trimmed.substring(eq + 1).trim();
                            if (val.startsWith("\"") && val.endsWith("\"") && val.length() >= 2) {
                                val = val.substring(1, val.length() - 1);
                            } else if (val.startsWith("'") && val.endsWith("'") && val.length() >= 2) {
                                val = val.substring(1, val.length() - 1);
                            }
                            if (val.isEmpty() || val.startsWith("${") || val.contains("PASTE_YOUR") || val.contains("YOUR_16_CHAR")) {
                                continue;
                            }
                            if (System.getenv(key) == null) {
                                System.setProperty(key, val);
                            }
                            // Also mirror MAIL_* to spring.mail.* if applicable
                            if ("MAIL_HOST".equals(key)) {
                                System.setProperty("spring.mail.host", val);
                            } else if ("MAIL_PORT".equals(key)) {
                                System.setProperty("spring.mail.port", val);
                            } else if ("MAIL_USERNAME".equals(key)) {
                                System.setProperty("spring.mail.username", val);
                            } else if ("MAIL_PASSWORD".equals(key)) {
                                System.setProperty("spring.mail.password", val);
                            }
                        }
                    }
                } catch (Exception ignored) {
                }
            }
        }
    }

    @Bean
    CommandLineRunner loadCareers(
            CareerRepository careerRepository) {

        return args -> {

            if (careerRepository.count() == 0) {

                // =========================
                // JAVA BACKEND DEVELOPER
                // =========================

                Career javaBackend = new Career();

                javaBackend.setName(
                        "Java Backend Developer"
                );

                javaBackend.setDescription(
                        "Develop backend applications using Java and Spring Boot."
                );

                javaBackend.setRequiredSkills(
                        "java,sql,spring boot,rest api"
                );

                javaBackend.setRequiredInterests(
                        "backend development,software development"
                );

                careerRepository.save(javaBackend);


                // =========================
                // FULL STACK DEVELOPER
                // =========================

                Career fullStack = new Career();

                fullStack.setName(
                        "Full Stack Developer"
                );

                fullStack.setDescription(
                        "Build both frontend and backend applications."
                );

                fullStack.setRequiredSkills(
                        "java,sql,react,spring boot"
                );

                fullStack.setRequiredInterests(
                        "web development,software development"
                );

                careerRepository.save(fullStack);


                // =========================
                // DATA ANALYST
                // =========================

                Career dataAnalyst = new Career();

                dataAnalyst.setName(
                        "Data Analyst"
                );

                dataAnalyst.setDescription(
                        "Analyze data and generate useful insights."
                );

                dataAnalyst.setRequiredSkills(
                        "sql,python,excel"
                );

                dataAnalyst.setRequiredInterests(
                        "data science,data analysis"
                );

                careerRepository.save(dataAnalyst);
            }
        };
    }

    @Bean
    CommandLineRunner ensureStudentRoles(StudentRepository studentRepository) {
        return args -> {
            try {
                studentRepository.findAll().forEach(student -> {
                    if (student.getRole() == null) {
                        student.setRole(Role.STUDENT);
                        studentRepository.save(student);
                    }
                });
            } catch (Exception e) {
                // Ignore safely if table does not exist or schema updating
            }
        };
    }

    @Bean
    CommandLineRunner loadDefaultSkills(SkillRepository skillRepository) {
        return args -> {
            try {
                String[][] defaultSkills = {
                    {"Java", "TECHNICAL"},
                    {"Python", "TECHNICAL"},
                    {"React", "TECHNICAL"},
                    {"SQL", "TECHNICAL"},
                    {"Spring Boot", "TECHNICAL"},
                    {"Git", "TECHNICAL"},
                    {"JavaScript", "TECHNICAL"},
                    {"Docker", "TECHNICAL"},
                    {"AWS", "TECHNICAL"},
                    {"Node.js", "TECHNICAL"},
                    {"HTML/CSS", "TECHNICAL"},
                    {"TypeScript", "TECHNICAL"},
                    {"Communication", "PROFESSIONAL"},
                    {"Problem Solving", "PROFESSIONAL"},
                    {"Teamwork", "PROFESSIONAL"},
                    {"Leadership", "PROFESSIONAL"},
                    {"Time Management", "PROFESSIONAL"},
                    {"Adaptability", "PROFESSIONAL"},
                    {"Presentation", "PROFESSIONAL"},
                    {"Critical Thinking", "PROFESSIONAL"}
                };

                for (String[] item : defaultSkills) {
                    String name = item[0];
                    String category = item[1];
                    if (skillRepository.findByNameIgnoreCase(name).isEmpty()) {
                        skillRepository.save(new Skill(name, category));
                    }
                }
            } catch (Exception e) {
                // Ignore safely during tests or if already populated
            }
        };
    }

    @Bean
    CommandLineRunner initOrResetAdmin(StudentRepository studentRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            try {
                // Check if admin user exists with email admin@smartcareer.com or name admin
                java.util.Optional<Student> adminOpt = studentRepository.findByEmail("admin@smartcareer.com")
                        .or(() -> studentRepository.findByNameIgnoreCase("admin").filter(s -> s.getRole() == Role.ADMIN));

                Student admin;
                if (adminOpt.isPresent()) {
                    admin = adminOpt.get();
                } else {
                    // Check if an ADMIN already exists in the database
                    java.util.List<Student> existingAdmins = studentRepository.findAll().stream()
                            .filter(s -> s.getRole() == Role.ADMIN)
                            .toList();
                    if (!existingAdmins.isEmpty()) {
                        // Safely reset the existing primary ADMIN account (e.g. ID 12)
                        admin = existingAdmins.get(0);
                    } else {
                        // Create exactly ONE Admin account
                        admin = new Student();
                    }
                }

                admin.setName("admin");
                admin.setEmail("admin@smartcareer.com");
                admin.setPassword(passwordEncoder.encode("Admin@12345"));
                admin.setRole(Role.ADMIN);
                admin.setEmailVerified(true);
                studentRepository.save(admin);
                System.out.println(">>> [ADMIN_SETUP] Configured Admin ID=" + admin.getId() + " username=admin email=" + admin.getEmail() + " with BCrypt password.");
            } catch (Exception e) {
                System.err.println("Failed to setup/reset admin: " + e.getMessage());
            }
        };
    }
}