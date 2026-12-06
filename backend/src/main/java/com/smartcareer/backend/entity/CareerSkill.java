package com.smartcareer.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "career_skills")
public class CareerSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "career_id")
    private Career career;

    @ManyToOne
    @JoinColumn(name = "skill_id")
    private Skill skill;

    private String requiredLevel;
    private String importance;

    public CareerSkill() {
    }

    public CareerSkill(Career career, Skill skill, String requiredLevel, String importance) {
        this.career = career;
        this.skill = skill;
        this.requiredLevel = requiredLevel;
        this.importance = importance != null ? importance : "HIGH";
    }

    public Long getId() {
        return id;
    }

    public Career getCareer() {
        return career;
    }

    public void setCareer(Career career) {
        this.career = career;
    }

    public Skill getSkill() {
        return skill;
    }

    public void setSkill(Skill skill) {
        this.skill = skill;
    }

    public String getRequiredLevel() {
        return requiredLevel;
    }

    public void setRequiredLevel(String requiredLevel) {
        this.requiredLevel = requiredLevel;
    }

    public String getImportance() {
        return importance != null ? importance : "HIGH";
    }

    public void setImportance(String importance) {
        this.importance = importance;
    }
}