package com.smartcareer.backend.controller;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.smartcareer.backend.dto.resume.ResumeAnalysisResponseDto;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.service.resume.ResumeAnalyzerService;

@RestController
@RequestMapping("/api/resume")
public class ResumeAnalyzerController {

    private static final Logger logger = LoggerFactory.getLogger(ResumeAnalyzerController.class);

    private final ResumeAnalyzerService resumeAnalyzerService;
    private final StudentRepository studentRepository;

    public ResumeAnalyzerController(ResumeAnalyzerService resumeAnalyzerService, StudentRepository studentRepository) {
        this.resumeAnalyzerService = resumeAnalyzerService;
        this.studentRepository = studentRepository;
    }

    @PostMapping(value = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> analyzeResume(
            @RequestParam(value = "file", required = false) MultipartFile file,
            Authentication authentication) {

        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Please upload your resume first."));
        }

        String originalFilename = file.getOriginalFilename();
        String contentType = file.getContentType();
        boolean hasPdfExt = originalFilename != null && originalFilename.toLowerCase().endsWith(".pdf");
        boolean hasPdfMime = contentType != null && (contentType.equalsIgnoreCase("application/pdf") || contentType.equalsIgnoreCase("application/x-pdf"));

        if (!hasPdfExt && !hasPdfMime) {
            return ResponseEntity.badRequest().body(Map.of("error", "Please upload a PDF resume."));
        }

        Long studentId = null;
        if (authentication != null && authentication.getName() != null) {
            studentId = studentRepository.findByEmail(authentication.getName())
                    .map(Student::getId)
                    .orElse(null);
        }

        try {
            ResumeAnalysisResponseDto result = resumeAnalyzerService.analyzeResume(file, studentId);
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (IllegalStateException e) {
            String msg = e.getMessage() != null ? e.getMessage() : "Resume analysis service error.";
            HttpStatus status;
            String lower = msg.toLowerCase();
            if (lower.contains("not configured")) {
                status = HttpStatus.SERVICE_UNAVAILABLE;
            } else if (lower.contains("rate limit") || lower.contains("quota") || lower.contains("429")) {
                status = HttpStatus.TOO_MANY_REQUESTS;
            } else {
                status = HttpStatus.BAD_GATEWAY;
            }
            return ResponseEntity.status(status).body(Map.of("error", msg));
        } catch (Exception e) {
            logger.error("Resume analysis execution failed: {}", e.getMessage(), e);
            String detail = e.getMessage() != null && !e.getMessage().isBlank()
                    ? e.getMessage()
                    : "Resume upload failed. Please try again.";
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", detail));
        }
    }
}