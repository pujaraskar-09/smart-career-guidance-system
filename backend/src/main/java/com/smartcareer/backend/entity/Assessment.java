package com.smartcareer.backend.entity;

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

    private Long studentId;

    private String workInterest;

    private String problemSolving;

    private String programmingInterest;

    private String workPreference;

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

    public String getWorkInterest() {
        return workInterest;
    }

    public void setWorkInterest(String workInterest) {
        this.workInterest = workInterest;
    }

    public String getProblemSolving() {
        return problemSolving;
    }

    public void setProblemSolving(String problemSolving) {
        this.problemSolving = problemSolving;
    }

    public String getProgrammingInterest() {
        return programmingInterest;
    }

    public void setProgrammingInterest(String programmingInterest) {
        this.programmingInterest = programmingInterest;
    }

    public String getWorkPreference() {
        return workPreference;
    }

    public void setWorkPreference(String workPreference) {
        this.workPreference = workPreference;
    }
}