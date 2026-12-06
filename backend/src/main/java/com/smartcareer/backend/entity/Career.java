package com.smartcareer.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "careers")
public class Career {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String requiredSkills;

    @Column(columnDefinition = "TEXT")
    private String requiredInterests;

    private String sector;

    private String domain;

    @Column(columnDefinition = "TEXT")
    private String whatTheyDo;

    @Column(columnDefinition = "TEXT")
    private String commonJobTitles;

    private String experienceLevel;

    @Column(columnDefinition = "TEXT")
    private String certifications;

    private String salaryRange;

    @Column(columnDefinition = "TEXT")
    private String learningPathSummary;

    public Career() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getTitle() {
        return name;
    }

    public void setTitle(String title) {
        this.name = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getRequiredSkills() {
        return requiredSkills;
    }

    public void setRequiredSkills(String requiredSkills) {
        this.requiredSkills = requiredSkills;
    }

    public String getRequiredInterests() {
        return requiredInterests;
    }

    public void setRequiredInterests(String requiredInterests) {
        this.requiredInterests = requiredInterests;
    }

    public String getSector() {
        return sector;
    }

    public void setSector(String sector) {
        this.sector = sector;
    }

    public String getDomain() {
        return domain;
    }

    public void setDomain(String domain) {
        this.domain = domain;
    }

    public String getWhatTheyDo() {
        return whatTheyDo;
    }

    public void setWhatTheyDo(String whatTheyDo) {
        this.whatTheyDo = whatTheyDo;
    }

    public String getCommonJobTitles() {
        return commonJobTitles;
    }

    public void setCommonJobTitles(String commonJobTitles) {
        this.commonJobTitles = commonJobTitles;
    }

    public String getExperienceLevel() {
        return experienceLevel;
    }

    public void setExperienceLevel(String experienceLevel) {
        this.experienceLevel = experienceLevel;
    }

    public String getCertifications() {
        return certifications;
    }

    public void setCertifications(String certifications) {
        this.certifications = certifications;
    }

    public String getSalaryRange() {
        return salaryRange;
    }

    public void setSalaryRange(String salaryRange) {
        this.salaryRange = salaryRange;
    }

    public String getLearningPathSummary() {
        return learningPathSummary;
    }

    public void setLearningPathSummary(String learningPathSummary) {
        this.learningPathSummary = learningPathSummary;
    }
}