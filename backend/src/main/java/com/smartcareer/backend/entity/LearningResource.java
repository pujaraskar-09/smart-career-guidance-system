package com.smartcareer.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class LearningResource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String type;
    private String url;
    private String description;

    private String difficulty;
    private String category;
    private String scope;
    private String estimatedTime;
    private String provider;
    private Long careerId;
    private Boolean isFree = Boolean.TRUE;

    @ManyToOne
    @JoinColumn(name = "skill_id")
    private Skill skill;

    public LearningResource() {
    }

    public LearningResource(String title, String type, String url, String description,
                            String difficulty, String category, String scope,
                            String estimatedTime, String provider, Skill skill, Long careerId) {
        this.title = title;
        this.type = type;
        this.url = url;
        this.description = description;
        this.difficulty = difficulty != null ? difficulty : "BEGINNER";
        this.category = category != null ? category : "OFFICIAL_DOCS";
        this.scope = scope != null ? scope : (careerId != null ? "CAREER_SPECIFIC" : (skill != null ? "SKILL_SPECIFIC" : "GENERAL_FOUNDATION"));
        this.estimatedTime = estimatedTime;
        this.provider = provider;
        this.skill = skill;
        this.careerId = careerId;
        this.isFree = Boolean.TRUE;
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

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getDifficulty() {
        return difficulty != null ? difficulty : "BEGINNER";
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public String getCategory() {
        return category != null ? category : "OFFICIAL_DOCS";
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getScope() {
        return scope != null ? scope : "SKILL_SPECIFIC";
    }

    public void setScope(String scope) {
        this.scope = scope;
    }

    public String getEstimatedTime() {
        return estimatedTime;
    }

    public void setEstimatedTime(String estimatedTime) {
        this.estimatedTime = estimatedTime;
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public Long getCareerId() {
        return careerId;
    }

    public void setCareerId(Long careerId) {
        this.careerId = careerId;
    }

    public Boolean getIsFree() {
        return isFree != null ? isFree : Boolean.TRUE;
    }

    public void setIsFree(Boolean isFree) {
        this.isFree = isFree;
    }

    public Skill getSkill() {
        return skill;
    }

    public void setSkill(Skill skill) {
        this.skill = skill;
    }
}