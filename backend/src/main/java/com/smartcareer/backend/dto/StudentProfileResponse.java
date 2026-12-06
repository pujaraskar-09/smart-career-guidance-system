package com.smartcareer.backend.dto;

import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.List;

import com.smartcareer.backend.entity.Student;

public class StudentProfileResponse {

    private Long id;
    private String name;
    private String username;
    private String email;
    private String phone;

    // Personal Information
    private String profilePhoto;
    private LocalDate dateOfBirth;
    private String gender;
    private String city;
    private String age;

    // Academic Information
    private String degree;
    private String education;
    private String branch;
    private String specialization;
    private String college;
    private String university;
    private String currentYear;
    private String graduationYear;
    private String cgpa;
    private String percentage;

    // Career / Skills Information
    private String skills;
    private String interests;
    private String careerInterests;
    private String careerGoal;
    private String targetRole;
    private String careerLevel;
    private String workType;
    private List<SkillDto> skillsList = new ArrayList<>();

    // Professional Information
    private String professionalSummary;
    private String experienceLevel;
    private String internshipExperience;
    private String certifications;
    private String projects;

    // Account & Security flags
    private Boolean phoneVerified;
    private Boolean emailVerified;

    public StudentProfileResponse() {
    }

    public StudentProfileResponse(Student student) {
        this.id = student.getId();
        this.name = student.getName();
        this.username = student.getUsername() != null && !student.getUsername().isBlank()
                ? student.getUsername()
                : (student.getRole() != null && student.getRole().name().equals("ADMIN") ? student.getName() : null);
        this.email = student.getEmail();
        this.phone = student.getPhone();

        // Personal
        this.profilePhoto = student.getProfilePhoto();
        this.dateOfBirth = student.getDateOfBirth();
        this.gender = student.getGender();
        this.city = student.getCity();
        if (student.getDateOfBirth() != null) {
            this.age = String.valueOf(Period.between(student.getDateOfBirth(), LocalDate.now()).getYears());
        } else {
            this.age = "Not provided";
        }

        // Academic
        this.degree = student.getDegree();
        this.education = student.getEducation();
        this.branch = student.getBranch();
        this.specialization = student.getSpecialization();
        this.college = student.getCollege();
        this.university = student.getUniversity();
        this.currentYear = student.getCurrentYear();
        this.graduationYear = student.getGraduationYear();
        this.cgpa = student.getCgpa();
        this.percentage = student.getPercentage();

        // Career / Skills
        this.skills = student.getSkills();
        this.interests = student.getInterests();
        this.careerInterests = student.getCareerInterests();
        this.careerGoal = student.getCareerGoal();
        this.targetRole = student.getTargetRole();
        this.careerLevel = student.getCareerLevel();
        this.workType = student.getWorkType();

        // Professional
        this.professionalSummary = student.getProfessionalSummary();
        this.experienceLevel = student.getExperienceLevel();
        this.internshipExperience = student.getInternshipExperience();
        this.certifications = student.getCertifications();
        this.projects = student.getProjects();

        // Security
        this.phoneVerified = student.getPhoneVerified();
        this.emailVerified = student.getEmailVerified();
    }

    public StudentProfileResponse(Student student, List<SkillDto> skillsList) {
        this(student);
        if (skillsList != null) {
            this.skillsList = skillsList;
        }
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public String getProfilePhoto() {
        return profilePhoto;
    }

    public void setProfilePhoto(String profilePhoto) {
        this.profilePhoto = profilePhoto;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getAge() {
        return age;
    }

    public void setAge(String age) {
        this.age = age;
    }

    public String getDegree() {
        return degree;
    }

    public String getEducation() {
        return education;
    }

    public String getBranch() {
        return branch;
    }

    public String getSpecialization() {
        return specialization;
    }

    public void setSpecialization(String specialization) {
        this.specialization = specialization;
    }

    public String getCollege() {
        return college;
    }

    public String getUniversity() {
        return university;
    }

    public void setUniversity(String university) {
        this.university = university;
    }

    public String getCurrentYear() {
        return currentYear;
    }

    public String getGraduationYear() {
        return graduationYear;
    }

    public String getCgpa() {
        return cgpa;
    }

    public String getPercentage() {
        return percentage;
    }

    public void setPercentage(String percentage) {
        this.percentage = percentage;
    }

    public String getSkills() {
        return skills;
    }

    public String getInterests() {
        return interests;
    }

    public String getCareerInterests() {
        return careerInterests;
    }

    public String getCareerGoal() {
        return careerGoal;
    }

    public String getTargetRole() {
        return targetRole;
    }

    public String getCareerLevel() {
        return careerLevel;
    }

    public String getWorkType() {
        return workType;
    }

    public List<SkillDto> getSkillsList() {
        return skillsList;
    }

    public void setSkillsList(List<SkillDto> skillsList) {
        this.skillsList = skillsList;
    }

    public String getProfessionalSummary() {
        return professionalSummary;
    }

    public void setProfessionalSummary(String professionalSummary) {
        this.professionalSummary = professionalSummary;
    }

    public String getExperienceLevel() {
        return experienceLevel;
    }

    public void setExperienceLevel(String experienceLevel) {
        this.experienceLevel = experienceLevel;
    }

    public String getInternshipExperience() {
        return internshipExperience;
    }

    public void setInternshipExperience(String internshipExperience) {
        this.internshipExperience = internshipExperience;
    }

    public String getCertifications() {
        return certifications;
    }

    public void setCertifications(String certifications) {
        this.certifications = certifications;
    }

    public String getProjects() {
        return projects;
    }

    public void setProjects(String projects) {
        this.projects = projects;
    }

    public Boolean getPhoneVerified() {
        return phoneVerified;
    }

    public void setPhoneVerified(Boolean phoneVerified) {
        this.phoneVerified = phoneVerified;
    }

    public Boolean getEmailVerified() {
        return emailVerified;
    }

    public void setEmailVerified(Boolean emailVerified) {
        this.emailVerified = emailVerified;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }
}
