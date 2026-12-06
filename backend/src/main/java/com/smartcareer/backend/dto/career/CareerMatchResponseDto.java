package com.smartcareer.backend.dto.career;

import java.util.ArrayList;
import java.util.List;

public class CareerMatchResponseDto {
    private Long careerId;
    private String title;
    private String sector;
    private String domain;
    private String description;
    private int matchPercentage;
    private int matchingSkillsCount;
    private int totalRequiredSkills;
    private List<String> matchingSkills = new ArrayList<>();
    private List<String> missingSkills = new ArrayList<>();
    private String explanation;
    private String recommendationLevel; // Top Match, Strong Match, Potential Match, Emerging / Foundational
    private boolean isCurrentTarget;
    private String salaryRange;

    // Explainable score breakdown & real evidence metrics
    private boolean assessmentTaken;
    private boolean preliminary;
    private int skillScoreContribution;
    private int proficiencyScoreContribution;
    private int interestScoreContribution;
    private int assessmentScoreContribution;
    private String matchReason;
    private List<String> nextSteps = new ArrayList<>();

    public CareerMatchResponseDto() {
    }

    public Long getCareerId() {
        return careerId;
    }

    public void setCareerId(Long careerId) {
        this.careerId = careerId;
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

    public int getMatchPercentage() {
        return matchPercentage;
    }

    public void setMatchPercentage(int matchPercentage) {
        this.matchPercentage = matchPercentage;
    }

    public int getMatchingSkillsCount() {
        return matchingSkillsCount;
    }

    public void setMatchingSkillsCount(int matchingSkillsCount) {
        this.matchingSkillsCount = matchingSkillsCount;
    }

    public int getTotalRequiredSkills() {
        return totalRequiredSkills;
    }

    public void setTotalRequiredSkills(int totalRequiredSkills) {
        this.totalRequiredSkills = totalRequiredSkills;
    }

    public List<String> getMatchingSkills() {
        return matchingSkills;
    }

    public void setMatchingSkills(List<String> matchingSkills) {
        this.matchingSkills = matchingSkills;
    }

    public List<String> getMissingSkills() {
        return missingSkills;
    }

    public void setMissingSkills(List<String> missingSkills) {
        this.missingSkills = missingSkills;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }

    public String getRecommendationLevel() {
        return recommendationLevel;
    }

    public void setRecommendationLevel(String recommendationLevel) {
        this.recommendationLevel = recommendationLevel;
    }

    public boolean isCurrentTarget() {
        return isCurrentTarget;
    }

    public void setCurrentTarget(boolean currentTarget) {
        isCurrentTarget = currentTarget;
    }

    public String getSalaryRange() {
        return salaryRange;
    }

    public void setSalaryRange(String salaryRange) {
        this.salaryRange = salaryRange;
    }

    public boolean isAssessmentTaken() {
        return assessmentTaken;
    }

    public void setAssessmentTaken(boolean assessmentTaken) {
        this.assessmentTaken = assessmentTaken;
    }

    public boolean isPreliminary() {
        return preliminary;
    }

    public void setPreliminary(boolean preliminary) {
        this.preliminary = preliminary;
    }

    public int getSkillScoreContribution() {
        return skillScoreContribution;
    }

    public void setSkillScoreContribution(int skillScoreContribution) {
        this.skillScoreContribution = skillScoreContribution;
    }

    public int getProficiencyScoreContribution() {
        return proficiencyScoreContribution;
    }

    public void setProficiencyScoreContribution(int proficiencyScoreContribution) {
        this.proficiencyScoreContribution = proficiencyScoreContribution;
    }

    public int getInterestScoreContribution() {
        return interestScoreContribution;
    }

    public void setInterestScoreContribution(int interestScoreContribution) {
        this.interestScoreContribution = interestScoreContribution;
    }

    public int getAssessmentScoreContribution() {
        return assessmentScoreContribution;
    }

    public void setAssessmentScoreContribution(int assessmentScoreContribution) {
        this.assessmentScoreContribution = assessmentScoreContribution;
    }

    public String getMatchReason() {
        return matchReason;
    }

    public void setMatchReason(String matchReason) {
        this.matchReason = matchReason;
    }

    public List<String> getNextSteps() {
        return nextSteps;
    }

    public void setNextSteps(List<String> nextSteps) {
        this.nextSteps = nextSteps;
    }
}
