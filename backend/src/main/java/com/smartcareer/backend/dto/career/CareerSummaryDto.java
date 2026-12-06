package com.smartcareer.backend.dto.career;

public class CareerSummaryDto {
    private Long id;
    private String title;
    private String sector;
    private String domain;
    private String description;
    private String experienceLevel;
    private String salaryRange;
    private int skillCount;

    public CareerSummaryDto() {
    }

    public CareerSummaryDto(Long id, String title, String sector, String domain, String description, String experienceLevel, String salaryRange, int skillCount) {
        this.id = id;
        this.title = title;
        this.sector = sector;
        this.domain = domain;
        this.description = description;
        this.experienceLevel = experienceLevel;
        this.salaryRange = salaryRange;
        this.skillCount = skillCount;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getExperienceLevel() {
        return experienceLevel;
    }

    public void setExperienceLevel(String experienceLevel) {
        this.experienceLevel = experienceLevel;
    }

    public String getSalaryRange() {
        return salaryRange;
    }

    public void setSalaryRange(String salaryRange) {
        this.salaryRange = salaryRange;
    }

    public int getSkillCount() {
        return skillCount;
    }

    public void setSkillCount(int skillCount) {
        this.skillCount = skillCount;
    }
}
