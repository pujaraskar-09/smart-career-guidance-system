package com.smartcareer.backend.service;

import java.io.File;
import java.io.FileInputStream;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.Arrays;
import java.util.List;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import com.smartcareer.backend.service.ai.GeminiLlmProvider;
import com.smartcareer.backend.service.resume.ResumeAnalyzerService;

public class GenerateTestResumes {

    private static final String SCRATCH_DIR = "C:\\Users\\Puja Raskar\\.gemini\\antigravity\\brain\\536be7b1-0ded-4b4b-8d25-4ce5d598c9bb\\scratch";

    private void createPdf(String outputPath, String name, String title, List<String> sections) throws Exception {
        try (PDDocument document = new PDDocument()) {
            PDPage page = new PDPage();
            document.addPage(page);

            try (PDPageContentStream stream = new PDPageContentStream(document, page)) {
                stream.beginText();
                stream.setFont(PDType1Font.HELVETICA_BOLD, 16);
                stream.setLeading(18f);
                stream.newLineAtOffset(50, 740);

                stream.showText(name);
                stream.newLine();
                stream.setFont(PDType1Font.HELVETICA, 12);
                stream.showText(title);
                stream.newLine();
                stream.newLine();

                for (String line : sections) {
                    if (line.startsWith("SECTION:")) {
                        stream.setFont(PDType1Font.HELVETICA_BOLD, 13);
                        stream.showText(line.substring(8));
                        stream.newLine();
                        stream.setFont(PDType1Font.HELVETICA, 10);
                    } else {
                        stream.showText(line);
                        stream.newLine();
                    }
                }

                stream.endText();
            }

            File outFile = new File(outputPath);
            outFile.getParentFile().mkdirs();
            document.save(outFile);
        }
    }

    @Test
    public void generateAndVerifyResumes() throws Exception {
        String javaResumePath = Paths.get(SCRATCH_DIR, "resume_backend_java.pdf").toString();
        List<String> javaContent = Arrays.asList(
            "Email: rohan.sharma@example.com | Phone: +91-9876543210 | Location: Pune, India",
            "LinkedIn: linkedin.com/in/rohansharma-dev | GitHub: github.com/rohansharma",
            "",
            "SECTION:SUMMARY",
            "Dedicated Backend Software Engineer with 2+ years of experience building high-throughput microservices",
            "using Java, Spring Boot, PostgreSQL, Kafka, and Redis. Passionate about system design, REST APIs, and Docker.",
            "",
            "SECTION:TECHNICAL SKILLS",
            "Languages: Java 17, SQL, Python, JavaScript",
            "Frameworks: Spring Boot, Spring Security, Hibernate / JPA, Spring Cloud",
            "Databases & Cache: PostgreSQL, MySQL, Redis, MongoDB",
            "Messaging & Tools: Apache Kafka, RabbitMQ, Docker, Kubernetes, Git, Maven, JUnit 5, Mockito",
            "Cloud: AWS (EC2, S3, RDS), Linux, CI/CD with GitHub Actions",
            "",
            "SECTION:WORK EXPERIENCE & PROJECTS",
            "1. Distributed E-Commerce Microservices Platform",
            "- Engineered scalable order and inventory microservices handling 5,000 requests per second.",
            "- Integrated Apache Kafka for event-driven asynchronous communication between services.",
            "- Optimized database indexing and JPA queries reducing latency by 42%.",
            "",
            "2. Payment Processing Gateway Integration",
            "- Implemented idempotent payment callback mechanisms using Redis distributed locks and Spring Boot.",
            "- Achieved 99.9% unit and integration test coverage with JUnit 5 and Mockito.",
            "",
            "SECTION:EDUCATION",
            "Bachelor of Technology in Computer Engineering - Savitribai Phule Pune University, 2024 (CGPA: 8.8/10)"
        );

        createPdf(javaResumePath, "Rohan Sharma", "Java Backend Developer", javaContent);
        System.out.println("Created Java Resume PDF at: " + javaResumePath);

        String reactResumePath = Paths.get(SCRATCH_DIR, "resume_frontend_react.pdf").toString();
        List<String> reactContent = Arrays.asList(
            "Email: ananya.patel@example.com | Phone: +91-9123456780 | Location: Mumbai, India",
            "Portfolio: ananyapatel.dev | GitHub: github.com/ananyapatel",
            "",
            "SECTION:SUMMARY",
            "Frontend Engineer specializing in modern user interfaces with React, TypeScript, Redux Toolkit, and Tailwind CSS.",
            "Experienced in responsive web applications, accessibility (WCAG 2.1), and REST API integration.",
            "",
            "SECTION:TECHNICAL SKILLS",
            "Languages: JavaScript (ES6+), TypeScript, HTML5, CSS3",
            "Libraries & Frameworks: React.js, Next.js, Redux Toolkit, Zustand, Tailwind CSS, Material UI",
            "Testing & Tools: Jest, React Testing Library, Vite, Webpack, Git, Figma, NPM, Chrome DevTools",
            "",
            "SECTION:KEY PROJECTS",
            "1. Real-Time Collaborative Task Dashboard",
            "- Built responsive single-page web app in React and TypeScript with real-time WebSockets synchronization.",
            "- Reduced bundle size by 35% using code splitting, dynamic imports, and memoization.",
            "",
            "2. Interactive Analytics & Reporting Portal",
            "- Designed accessible data visualization charts using Chart.js and React.",
            "- Implemented dark mode theme support and seamless mobile navigation.",
            "",
            "SECTION:EDUCATION",
            "Bachelor of Science in Information Technology - Mumbai University, 2024"
        );

        createPdf(reactResumePath, "Ananya Patel", "Frontend React Developer", reactContent);
        System.out.println("Created React Resume PDF at: " + reactResumePath);

        // Also create a non-pdf file for validation testing
        String textFilePath = Paths.get(SCRATCH_DIR, "invalid_resume.txt").toString();
        Files.writeString(Paths.get(textFilePath), "This is not a PDF file.");
        System.out.println("Created invalid text file at: " + textFilePath);

        // Verify PDFBox extraction directly using ResumeAnalyzerService logic
        ResumeAnalyzerService service = new ResumeAnalyzerService(new GeminiLlmProvider());
        byte[] pdfBytes = Files.readAllBytes(Paths.get(javaResumePath));
        MockMultipartFile mockFile = new MockMultipartFile("file", "resume_backend_java.pdf", "application/pdf", pdfBytes);

        String extracted = service.extractTextFromPdf(mockFile);
        assertNotNull(extracted);
        assertTrue(extracted.contains("Rohan Sharma"));
        assertTrue(extracted.contains("Spring Boot"));
        assertTrue(extracted.contains("PostgreSQL"));
        System.out.println("PDFBox Extraction verified successfully! Length: " + extracted.length());
    }
}
