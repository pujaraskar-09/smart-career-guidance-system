package com.smartcareer.backend.dto.ai;

import java.util.List;

public class CareerGuidanceResponse {

    private String careerContext;
    private String profileSummary;
    private List<String> strengthsFromProfile;
    private List<String> areasToExplore;
    private List<String> suggestedLearningSequence;
    private List<String> practicalProjectIdeas;
    private List<String> interviewPreparationTips;
    private List<String> followUpQuestions;
    private String disclaimer;
    private String modelUsed;
    private boolean personalized;

    public CareerGuidanceResponse() {}

    public String getCareerContext() { return careerContext; }
    public void setCareerContext(String careerContext) { this.careerContext = careerContext; }

    public String getProfileSummary() { return profileSummary; }
    public void setProfileSummary(String profileSummary) { this.profileSummary = profileSummary; }

    public List<String> getStrengthsFromProfile() { return strengthsFromProfile; }
    public void setStrengthsFromProfile(List<String> s) { this.strengthsFromProfile = s; }

    public List<String> getAreasToExplore() { return areasToExplore; }
    public void setAreasToExplore(List<String> areasToExplore) { this.areasToExplore = areasToExplore; }

    public List<String> getSuggestedLearningSequence() { return suggestedLearningSequence; }
    public void setSuggestedLearningSequence(List<String> s) { this.suggestedLearningSequence = s; }

    public List<String> getPracticalProjectIdeas() { return practicalProjectIdeas; }
    public void setPracticalProjectIdeas(List<String> p) { this.practicalProjectIdeas = p; }

    public List<String> getInterviewPreparationTips() { return interviewPreparationTips; }
    public void setInterviewPreparationTips(List<String> i) { this.interviewPreparationTips = i; }

    public List<String> getFollowUpQuestions() { return followUpQuestions; }
    public void setFollowUpQuestions(List<String> followUpQuestions) { this.followUpQuestions = followUpQuestions; }

    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }

    public String getModelUsed() { return modelUsed; }
    public void setModelUsed(String modelUsed) { this.modelUsed = modelUsed; }

    public boolean isPersonalized() { return personalized; }
    public void setPersonalized(boolean personalized) { this.personalized = personalized; }
}