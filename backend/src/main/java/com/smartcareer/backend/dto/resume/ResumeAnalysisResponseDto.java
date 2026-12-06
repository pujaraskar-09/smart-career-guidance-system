package com.smartcareer.backend.dto.resume;

import java.util.ArrayList;
import java.util.List;

public class ResumeAnalysisResponseDto {

    private int atsScore;
    private int resumeScore;
    private List<String> detectedSkills = new ArrayList<>();
    private List<String> strengths = new ArrayList<>();
    private List<String> improvements = new ArrayList<>();
    private List<String> interviewQuestions = new ArrayList<>();
    private String candidateName;
    private String modelUsed;

    public ResumeAnalysisResponseDto() {
    }

    public ResumeAnalysisResponseDto(int atsScore, int resumeScore, List<String> detectedSkills,
                                    List<String> strengths, List<String> improvements,
                                    List<String> interviewQuestions) {
        this.atsScore = atsScore;
        this.resumeScore = resumeScore;
        this.detectedSkills = detectedSkills != null ? detectedSkills : new ArrayList<>();
        this.strengths = strengths != null ? strengths : new ArrayList<>();
        this.improvements = improvements != null ? improvements : new ArrayList<>();
        this.interviewQuestions = interviewQuestions != null ? interviewQuestions : new ArrayList<>();
    }

    public int getAtsScore() {
        return atsScore;
    }

    public void setAtsScore(int atsScore) {
        this.atsScore = atsScore;
    }

    public int getResumeScore() {
        return resumeScore;
    }

    public void setResumeScore(int resumeScore) {
        this.resumeScore = resumeScore;
    }

    public List<String> getDetectedSkills() {
        return detectedSkills;
    }

    public void setDetectedSkills(List<String> detectedSkills) {
        this.detectedSkills = detectedSkills != null ? detectedSkills : new ArrayList<>();
    }

    public List<String> getStrengths() {
        return strengths;
    }

    public void setStrengths(List<String> strengths) {
        this.strengths = strengths != null ? strengths : new ArrayList<>();
    }

    public List<String> getImprovements() {
        return improvements;
    }

    public void setImprovements(List<String> improvements) {
        this.improvements = improvements != null ? improvements : new ArrayList<>();
    }

    public List<String> getInterviewQuestions() {
        return interviewQuestions;
    }

    public void setInterviewQuestions(List<String> interviewQuestions) {
        this.interviewQuestions = interviewQuestions != null ? interviewQuestions : new ArrayList<>();
    }

    public String getCandidateName() {
        return candidateName;
    }

    public void setCandidateName(String candidateName) {
        this.candidateName = candidateName;
    }

    public String getModelUsed() {
        return modelUsed;
    }

    public void setModelUsed(String modelUsed) {
        this.modelUsed = modelUsed;
    }
}
