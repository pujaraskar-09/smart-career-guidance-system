package com.smartcareer.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "skills")
public class Skill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String category;
    private String skillType; // SKILL, FRAMEWORK, TOOL, PLATFORM, DEPLOYMENT, DATABASE, CLOUD

    public Skill() {
    }

    public Skill(String name, String category) {
        this.name = name;
        this.category = category;
        this.skillType = "SKILL";
    }

    public Skill(String name, String category, String skillType) {
        this.name = name;
        this.category = category;
        this.skillType = skillType;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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
}