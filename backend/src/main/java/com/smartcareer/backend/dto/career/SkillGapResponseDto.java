package com.smartcareer.backend.dto.career;

import java.util.ArrayList;
import java.util.List;

public class SkillGapResponseDto {
    private Long careerId;
    private String careerTitle;
    private int readinessPercentage;
    private int totalSkillsRequired;
    private int acquiredCount;
    private int strongCount;
    private int improveCount;
    private int missingCount;
    private int studentSkillsRecordedCount;
    private boolean hasStudentSkills;
    private boolean hasCareerRequirements;
    private String readinessExplanation;
    private String calculationFormula;
    private String status; // CALCULATED, NO_REQUIREMENTS, NO_STUDENT_SKILLS
    private List<SkillGapItemDto> strongSkills = new ArrayList<>();
    private List<SkillGapItemDto> improveSkills = new ArrayList<>();
    private List<SkillGapItemDto> missingSkills = new ArrayList<>();
    private String overallRecommendation;

    public SkillGapResponseDto() {
    }

    public Long getCareerId() {
        return careerId;
    }

    public void setCareerId(Long careerId) {
        this.careerId = careerId;
    }

    public String getCareerTitle() {
        return careerTitle;
    }

    public void setCareerTitle(String careerTitle) {
        this.careerTitle = careerTitle;
    }

    public int getReadinessPercentage() {
        return readinessPercentage;
    }

    public void setReadinessPercentage(int readinessPercentage) {
        this.readinessPercentage = readinessPercentage;
    }

    public int getTotalSkillsRequired() {
        return totalSkillsRequired;
    }

    public void setTotalSkillsRequired(int totalSkillsRequired) {
        this.totalSkillsRequired = totalSkillsRequired;
    }

    public int getAcquiredCount() {
        return acquiredCount;
    }

    public void setAcquiredCount(int acquiredCount) {
        this.acquiredCount = acquiredCount;
    }

    public int getStrongCount() {
        return strongCount;
    }

    public void setStrongCount(int strongCount) {
        this.strongCount = strongCount;
    }

    public int getImproveCount() {
        return improveCount;
    }

    public void setImproveCount(int improveCount) {
        this.improveCount = improveCount;
    }

    public int getMissingCount() {
        return missingCount;
    }

    public void setMissingCount(int missingCount) {
        this.missingCount = missingCount;
    }

    public int getStudentSkillsRecordedCount() {
        return studentSkillsRecordedCount;
    }

    public void setStudentSkillsRecordedCount(int studentSkillsRecordedCount) {
        this.studentSkillsRecordedCount = studentSkillsRecordedCount;
    }

    public boolean isHasStudentSkills() {
        return hasStudentSkills;
    }

    public void setHasStudentSkills(boolean hasStudentSkills) {
        this.hasStudentSkills = hasStudentSkills;
    }

    public boolean isHasCareerRequirements() {
        return hasCareerRequirements;
    }

    public void setHasCareerRequirements(boolean hasCareerRequirements) {
        this.hasCareerRequirements = hasCareerRequirements;
    }

    public String getReadinessExplanation() {
        return readinessExplanation;
    }

    public void setReadinessExplanation(String readinessExplanation) {
        this.readinessExplanation = readinessExplanation;
    }

    public String getCalculationFormula() {
        return calculationFormula;
    }

    public void setCalculationFormula(String calculationFormula) {
        this.calculationFormula = calculationFormula;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public List<SkillGapItemDto> getStrongSkills() {
        return strongSkills;
    }

    public void setStrongSkills(List<SkillGapItemDto> strongSkills) {
        this.strongSkills = strongSkills;
    }

    public List<SkillGapItemDto> getImproveSkills() {
        return improveSkills;
    }

    public void setImproveSkills(List<SkillGapItemDto> improveSkills) {
        this.improveSkills = improveSkills;
    }

    public List<SkillGapItemDto> getMissingSkills() {
        return missingSkills;
    }

    public void setMissingSkills(List<SkillGapItemDto> missingSkills) {
        this.missingSkills = missingSkills;
    }

    public String getOverallRecommendation() {
        return overallRecommendation;
    }

    public void setOverallRecommendation(String overallRecommendation) {
        this.overallRecommendation = overallRecommendation;
    }
}
