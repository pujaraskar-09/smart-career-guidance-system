package com.smartcareer.backend.dto.career;

public class CareerSkillItemDto {
    private Long skillId;
    private String name;
    private String category;
    private String skillType;
    private String requiredLevel;
    private String importance;

    public CareerSkillItemDto() {
    }

    public CareerSkillItemDto(Long skillId, String name, String category, String skillType, String requiredLevel, String importance) {
        this.skillId = skillId;
        this.name = name;
        this.category = category;
        this.skillType = skillType;
        this.requiredLevel = requiredLevel;
        this.importance = importance;
    }

    public Long getSkillId() {
        return skillId;
    }

    public void setSkillId(Long skillId) {
        this.skillId = skillId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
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

    public String getImportance() {
        return importance;
    }

    public void setImportance(String importance) {
        this.importance = importance;
    }
}
