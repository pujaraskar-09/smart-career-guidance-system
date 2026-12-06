package com.smartcareer.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "assessments")
public class Assessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long studentId;

    private Integer technicalScore;

    private Integer interestScore;

    private Integer problemSolvingScore;

    private Integer communicationScore;

    private Integer overallScore;

    public Assessment() {
    }

    public Long getId() {
        return id;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public Integer getTechnicalScore() {
        return technicalScore != null ? technicalScore : 0;
    }

    public void setTechnicalScore(Integer technicalScore) {
        this.technicalScore = technicalScore;
    }

    public Integer getInterestScore() {
        return interestScore != null ? interestScore : 0;
    }

    public void setInterestScore(Integer interestScore) {
        this.interestScore = interestScore;
    }

    public Integer getProblemSolvingScore() {
        return problemSolvingScore != null ? problemSolvingScore : 0;
    }

    public void setProblemSolvingScore(Integer problemSolvingScore) {
        this.problemSolvingScore = problemSolvingScore;
    }

    public Integer getCommunicationScore() {
        return communicationScore != null ? communicationScore : 0;
    }

    public void setCommunicationScore(Integer communicationScore) {
        this.communicationScore = communicationScore;
    }

    public Integer getOverallScore() {
        return overallScore != null ? overallScore : 0;
    }

    public void setOverallScore(Integer overallScore) {
        this.overallScore = overallScore;
    }
}