package com.smartcareer.backend.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;

@Entity
@Table(name = "expert_reviews")
public class ExpertReview {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(name = "reviewer_name")
    private String reviewerName;

    @Column(name = "comments", columnDefinition = "TEXT")
    private String comments;

    @Column(name = "technical_feedback", columnDefinition = "TEXT")
    private String technicalFeedback;

    @Column(name = "improvement_areas", columnDefinition = "TEXT")
    private String improvementAreas;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public ExpertReview() {}

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }

    public String getReviewerName() { return reviewerName; }
    public void setReviewerName(String reviewerName) { this.reviewerName = reviewerName; }

    public String getComments() { return comments; }
    public void setComments(String comments) { this.comments = comments; }

    public String getTechnicalFeedback() { return technicalFeedback; }
    public void setTechnicalFeedback(String technicalFeedback) { this.technicalFeedback = technicalFeedback; }

    public String getImprovementAreas() { return improvementAreas; }
    public void setImprovementAreas(String improvementAreas) { this.improvementAreas = improvementAreas; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}