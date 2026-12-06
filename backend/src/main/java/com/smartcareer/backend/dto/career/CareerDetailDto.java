package com.smartcareer.backend.dto.career;

import java.util.ArrayList;
import java.util.List;

public class CareerDetailDto {
    private Long id;
    private String title;
    private String description;
    private String sector;
    private String domain;
    private String whatTheyDo;
    private String commonJobTitles;
    private String experienceLevel;
    private String certifications;
    private String salaryRange;
    private String learningPathSummary;

    private List<CareerSkillItemDto> allSkills = new ArrayList<>();
    private List<CareerSkillItemDto> coreSkills = new ArrayList<>();
    private List<CareerSkillItemDto> languages = new ArrayList<>();
    private List<CareerSkillItemDto> frameworks = new ArrayList<>();
    private List<CareerSkillItemDto> tools = new ArrayList<>();
    private List<CareerSkillItemDto> databases = new ArrayList<>();
    private List<CareerSkillItemDto> cloudAndPlatforms = new ArrayList<>();
    private List<CareerSkillItemDto> deployment = new ArrayList<>();

    public CareerDetailDto() {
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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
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

    public List<CareerSkillItemDto> getAllSkills() {
        return allSkills;
    }

    public void setAllSkills(List<CareerSkillItemDto> allSkills) {
        this.allSkills = allSkills;
    }

    public List<CareerSkillItemDto> getCoreSkills() {
        return coreSkills;
    }

    public void setCoreSkills(List<CareerSkillItemDto> coreSkills) {
        this.coreSkills = coreSkills;
    }

    public List<CareerSkillItemDto> getLanguages() {
        return languages;
    }

    public void setLanguages(List<CareerSkillItemDto> languages) {
        this.languages = languages;
    }

    public List<CareerSkillItemDto> getFrameworks() {
        return frameworks;
    }

    public void setFrameworks(List<CareerSkillItemDto> frameworks) {
        this.frameworks = frameworks;
    }

    public List<CareerSkillItemDto> getTools() {
        return tools;
    }

    public void setTools(List<CareerSkillItemDto> tools) {
        this.tools = tools;
    }

    public List<CareerSkillItemDto> getDatabases() {
        return databases;
    }

    public void setDatabases(List<CareerSkillItemDto> databases) {
        this.databases = databases;
    }

    public List<CareerSkillItemDto> getCloudAndPlatforms() {
        return cloudAndPlatforms;
    }

    public void setCloudAndPlatforms(List<CareerSkillItemDto> cloudAndPlatforms) {
        this.cloudAndPlatforms = cloudAndPlatforms;
    }

    public List<CareerSkillItemDto> getDeployment() {
        return deployment;
    }

    public void setDeployment(List<CareerSkillItemDto> deployment) {
        this.deployment = deployment;
    }
}
