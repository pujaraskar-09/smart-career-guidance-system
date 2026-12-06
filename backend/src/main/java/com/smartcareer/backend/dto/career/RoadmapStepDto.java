package com.smartcareer.backend.dto.career;

import java.util.ArrayList;
import java.util.List;

public class RoadmapStepDto {
    private int phaseNumber;
    private String phaseName;
    private String title;
    private String duration;
    private String description;
    private List<String> skillsCovered = new ArrayList<>();
    private List<LearningResourceDto> recommendedResources = new ArrayList<>();
    private String milestoneProject;
    private boolean isCompleted;
    private String status; // COMPLETED, IN_PROGRESS, UPCOMING

    public RoadmapStepDto() {
    }

    public RoadmapStepDto(int phaseNumber, String phaseName, String title, String duration,
                          String description, List<String> skillsCovered,
                          List<LearningResourceDto> recommendedResources,
                          String milestoneProject, boolean isCompleted, String status) {
        this.phaseNumber = phaseNumber;
        this.phaseName = phaseName;
        this.title = title;
        this.duration = duration;
        this.description = description;
        this.skillsCovered = skillsCovered != null ? skillsCovered : new ArrayList<>();
        this.recommendedResources = recommendedResources != null ? recommendedResources : new ArrayList<>();
        this.milestoneProject = milestoneProject;
        this.isCompleted = isCompleted;
        this.status = status;
    }

    public int getPhaseNumber() {
        return phaseNumber;
    }

    public void setPhaseNumber(int phaseNumber) {
        this.phaseNumber = phaseNumber;
    }

    public String getPhaseName() {
        return phaseName;
    }

    public void setPhaseName(String phaseName) {
        this.phaseName = phaseName;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDuration() {
        return duration;
    }

    public void setDuration(String duration) {
        this.duration = duration;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<String> getSkillsCovered() {
        return skillsCovered;
    }

    public void setSkillsCovered(List<String> skillsCovered) {
        this.skillsCovered = skillsCovered;
    }

    public List<LearningResourceDto> getRecommendedResources() {
        return recommendedResources;
    }

    public void setRecommendedResources(List<LearningResourceDto> recommendedResources) {
        this.recommendedResources = recommendedResources;
    }

    public String getMilestoneProject() {
        return milestoneProject;
    }

    public void setMilestoneProject(String milestoneProject) {
        this.milestoneProject = milestoneProject;
    }

    public boolean isCompleted() {
        return isCompleted;
    }

    public void setCompleted(boolean completed) {
        isCompleted = completed;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
