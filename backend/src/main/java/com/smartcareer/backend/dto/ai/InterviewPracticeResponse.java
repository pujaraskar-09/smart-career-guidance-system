package com.smartcareer.backend.dto.ai;

import java.util.List;

public class InterviewPracticeResponse {
    private List<String> strengths;
    private List<String> missingPoints;
    private String improvementSuggestion;
    private String suggestedBetterStructure;
    private String disclaimer;
    private String modelUsed;

    public InterviewPracticeResponse() {}

    public List<String> getStrengths() { return strengths; }
    public void setStrengths(List<String> strengths) { this.strengths = strengths; }

    public List<String> getMissingPoints() { return missingPoints; }
    public void setMissingPoints(List<String> missingPoints) { this.missingPoints = missingPoints; }

    public String getImprovementSuggestion() { return improvementSuggestion; }
    public void setImprovementSuggestion(String improvementSuggestion) { this.improvementSuggestion = improvementSuggestion; }

    public String getSuggestedBetterStructure() { return suggestedBetterStructure; }
    public void setSuggestedBetterStructure(String suggestedBetterStructure) { this.suggestedBetterStructure = suggestedBetterStructure; }

    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }

    public String getModelUsed() { return modelUsed; }
    public void setModelUsed(String modelUsed) { this.modelUsed = modelUsed; }
}