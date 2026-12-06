package com.smartcareer.backend.dto.career;

public class SkillGapItemDto {
    private Long skillId;
    private String skillName;
    private String category;
    private String skillType;
    private String requiredLevel;
    private String studentLevel;
    private String importance;
    private String status; // STRONG, NEEDS_IMPROVEMENT, NOT_RECORDED
    private String priority; // HIGH, MEDIUM, LOW
    private String notes;

    public SkillGapItemDto() {
    }

    public SkillGapItemDto(Long skillId, String skillName, String category, String skillType,
                           String requiredLevel, String studentLevel, String importance,
                           String status, String priority) {
        this(skillId, skillName, category, skillType, requiredLevel, studentLevel, importance, status, priority, null);
    }

    public SkillGapItemDto(Long skillId, String skillName, String category, String skillType,
                           String requiredLevel, String studentLevel, String importance,
                           String status, String priority, String notes) {
        this.skillId = skillId;
        this.skillName = skillName;
        this.category = category;
        this.skillType = skillType;
        this.requiredLevel = requiredLevel;
        this.studentLevel = studentLevel;
        this.importance = importance;
        this.status = status;
        this.priority = priority;
        this.notes = notes;
    }

    public Long getSkillId() {
        return skillId;
    }

    public void setSkillId(Long skillId) {
        this.skillId = skillId;
    }

    public String getSkillName() {
        return skillName;
    }

    public void setSkillName(String skillName) {
        this.skillName = skillName;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getSkillType() {
        return skillType;
    }

    public void setSkillType(String skillType) {
        this.skillType = skillType;
    }

    public String getRequiredLevel() {
        return requiredLevel;
    }

    public void setRequiredLevel(String requiredLevel) {
        this.requiredLevel = requiredLevel;
    }

    public String getStudentLevel() {
        return studentLevel;
    }

    public void setStudentLevel(String studentLevel) {
        this.studentLevel = studentLevel;
    }

    public String getImportance() {
        return importance;
    }

    public void setImportance(String importance) {
        this.importance = importance;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
