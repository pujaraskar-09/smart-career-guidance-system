package com.smartcareer.backend.dto.ai;

public class InterviewPracticeRequest {
    private String question;
    private String studentAnswer;
    private Long careerId;
    private String interviewType; // "technical", "hr", "behavioral"

    public InterviewPracticeRequest() {}

    public String getQuestion() { return question; }
    public void setQuestion(String question) { this.question = question; }

    public String getStudentAnswer() { return studentAnswer; }
    public void setStudentAnswer(String studentAnswer) { this.studentAnswer = studentAnswer; }

    public Long getCareerId() { return careerId; }
    public void setCareerId(Long careerId) { this.careerId = careerId; }

    public String getInterviewType() { return interviewType; }
    public void setInterviewType(String interviewType) { this.interviewType = interviewType; }
}