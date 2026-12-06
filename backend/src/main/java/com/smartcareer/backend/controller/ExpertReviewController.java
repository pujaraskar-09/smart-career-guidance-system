package com.smartcareer.backend.controller;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.smartcareer.backend.entity.ExpertReview;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.ExpertReviewRepository;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.security.JwtService;

/**
 * ExpertReviewController
 *
 * GET    /api/expert-reviews/{studentId}  — student views their own reviews
 * POST   /api/expert-reviews/{studentId}  — admin posts a review
 * DELETE /api/expert-reviews/{reviewId}   — admin deletes a review
 */
@RestController
@RequestMapping("/api/expert-reviews")
public class ExpertReviewController {

    private final ExpertReviewRepository reviewRepository;
    private final StudentRepository studentRepository;
    private final JwtService jwtService;

    public ExpertReviewController(
            ExpertReviewRepository reviewRepository,
            StudentRepository studentRepository,
            JwtService jwtService) {
        this.reviewRepository = reviewRepository;
        this.studentRepository = studentRepository;
        this.jwtService = jwtService;
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private Long resolveStudentIdFromToken(String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            try {
                String token = authHeader.substring(7);
                return jwtService.extractStudentId(token);
            } catch (Exception ignored) {}
        }
        return null;
    }

    @GetMapping("/{studentId}")
    public ResponseEntity<?> getReviews(
            @PathVariable Long studentId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        Long tokenStudentId = resolveStudentIdFromToken(authHeader);
        boolean admin = isAdmin();

        if (!admin && (tokenStudentId == null || !tokenStudentId.equals(studentId))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only view your own reviews."));
        }

        List<ExpertReview> reviews = reviewRepository.findByStudentIdOrderByCreatedAtDesc(studentId);
        List<Map<String, String>> result = new ArrayList<>();
        for (ExpertReview r : reviews) {
            Map<String, String> entry = new HashMap<>();
            entry.put("id", String.valueOf(r.getId()));
            entry.put("reviewerName", r.getReviewerName() != null ? r.getReviewerName() : "Expert Reviewer");
            entry.put("comments", r.getComments() != null ? r.getComments() : "");
            entry.put("technicalFeedback", r.getTechnicalFeedback() != null ? r.getTechnicalFeedback() : "");
            entry.put("improvementAreas", r.getImprovementAreas() != null ? r.getImprovementAreas() : "");
            entry.put("createdAt", r.getCreatedAt() != null ? r.getCreatedAt().toString() : "");
            result.add(entry);
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/{studentId}")
    public ResponseEntity<?> postReview(
            @PathVariable Long studentId,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only admins can post expert reviews."));
        }

        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        ExpertReview review = new ExpertReview();
        review.setStudent(studentOpt.get());
        review.setReviewerName(body.getOrDefault("reviewerName", "Expert Reviewer"));
        review.setComments(body.getOrDefault("comments", ""));
        review.setTechnicalFeedback(body.getOrDefault("technicalFeedback", ""));
        review.setImprovementAreas(body.getOrDefault("improvementAreas", ""));

        ExpertReview saved = reviewRepository.save(review);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Review posted successfully.");
        response.put("reviewId", String.valueOf(saved.getId()));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/{reviewId}")
    public ResponseEntity<?> deleteReview(
            @PathVariable Long reviewId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only admins can delete expert reviews."));
        }

        if (!reviewRepository.existsById(reviewId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Review not found."));
        }

        reviewRepository.deleteById(reviewId);
        return ResponseEntity.ok(Map.of("message", "Review deleted."));
    }
}