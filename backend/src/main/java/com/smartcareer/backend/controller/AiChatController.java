package com.smartcareer.backend.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.dto.ai.AiChatRequest;
import com.smartcareer.backend.dto.ai.AiChatResponse;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.security.JwtService;
import com.smartcareer.backend.service.ai.AiCareerService;

@RestController
@RequestMapping("/api/ai")
public class AiChatController {

    private final AiCareerService aiCareerService;
    private final JwtService jwtService;
    private final StudentRepository studentRepository;

    public AiChatController(
            AiCareerService aiCareerService,
            JwtService jwtService,
            StudentRepository studentRepository) {
        this.aiCareerService = aiCareerService;
        this.jwtService = jwtService;
        this.studentRepository = studentRepository;
    }

    @PostMapping("/chat")
    public ResponseEntity<?> chat(
            @RequestBody AiChatRequest request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (request == null || request.getMessage() == null || request.getMessage().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Message must not be empty.");
        }

        Long authenticatedStudentId = resolveStudentId(authHeader);

        try {
            AiChatResponse response = aiCareerService.processChat(authenticatedStudentId, request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("AI service is temporarily unavailable. Please try again.");
        }
    }

    @GetMapping("/suggestions")
    public ResponseEntity<List<String>> getSuggestions() {
        return ResponseEntity.ok(aiCareerService.getDefaultSuggestions());
    }

    private Long resolveStudentId(String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            try {
                String token = authHeader.substring(7);
                Long studentId = jwtService.extractStudentId(token);
                if (studentId != null) {
                    return studentId;
                }
                String identifier = jwtService.extractIdentifier(token);
                if (identifier != null && !identifier.isBlank()) {
                    Optional<Student> studentOpt = studentRepository.findByPhone(identifier);
                    if (studentOpt.isEmpty()) {
                        studentOpt = studentRepository.findByEmail(identifier);
                    }
                    if (studentOpt.isPresent()) {
                        return studentOpt.get().getId();
                    }
                }
            } catch (Exception ignored) {}
        }

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            String name = auth.getName();
            Optional<Student> s = studentRepository.findByPhone(name);
            if (s.isEmpty()) {
                s = studentRepository.findByEmail(name);
            }
            if (s.isPresent()) {
                return s.get().getId();
            }
        }
        return null;
    }
}
