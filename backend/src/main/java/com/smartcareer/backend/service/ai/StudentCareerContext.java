package com.smartcareer.backend.service.ai;

import java.util.ArrayList;
import java.util.List;

import com.smartcareer.backend.dto.career.CareerMatchResponseDto;
import com.smartcareer.backend.dto.career.LearningResourceDto;
import com.smartcareer.backend.dto.career.RoadmapStepDto;
import com.smartcareer.backend.dto.career.SkillGapItemDto;
import com.smartcareer.backend.dto.career.SkillGapResponseDto;
import com.smartcareer.backend.entity.Assessment;
import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.Student;

public class StudentCareerContext {
    private Student student;
    private Assessment assessment;
    private Career targetCareer;
    private List<CareerMatchResponseDto> recommendations = new ArrayList<>();
    private SkillGapResponseDto skillGap;
    private List<LearningResourceDto> resources = new ArrayList<>();
    private List<RoadmapStepDto> roadmap = new ArrayList<>();

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }

    public Assessment getAssessment() { return assessment; }
    public void setAssessment(Assessment assessment) { this.assessment = assessment; }

    public Career getTargetCareer() { return targetCareer; }
    public void setTargetCareer(Career targetCareer) { this.targetCareer = targetCareer; }

    public List<CareerMatchResponseDto> getRecommendations() { return recommendations; }
    public void setRecommendations(List<CareerMatchResponseDto> recommendations) { this.recommendations = recommendations; }

    public SkillGapResponseDto getSkillGap() { return skillGap; }
    public void setSkillGap(SkillGapResponseDto skillGap) { this.skillGap = skillGap; }

    public List<LearningResourceDto> getResources() { return resources; }
    public void setResources(List<LearningResourceDto> resources) { this.resources = resources; }

    public List<RoadmapStepDto> getRoadmap() { return roadmap; }
    public void setRoadmap(List<RoadmapStepDto> roadmap) { this.roadmap = roadmap; }

    public String toSystemPromptContext() {
        StringBuilder sb = new StringBuilder();
        sb.append("STUDENT PROFILE:\n");
        if (student != null) {
            sb.append("- Name: ").append(student.getName()).append("\n");
            sb.append("- Education: ").append(student.getEducation() != null ? student.getEducation() : "Not specified").append("\n");
            sb.append("- Branch/Specialization: ").append(student.getBranch() != null ? student.getBranch() : "Not specified").append("\n");
            sb.append("- Verified Skills in Profile: ").append(student.getSkills() != null ? student.getSkills() : "None yet").append("\n");
            sb.append("- Career Goal: ").append(student.getCareerGoal() != null ? student.getCareerGoal() : "Not set").append("\n");
        } else {
            sb.append("- No profile recorded yet.\n");
        }

        sb.append("\nASSESSMENT SCORES (Out of 100):\n");
        if (assessment != null) {
            sb.append("- Technical Aptitude: ").append(assessment.getTechnicalScore()).append("%\n");
            sb.append("- Domain / Interest: ").append(assessment.getInterestScore()).append("%\n");
            sb.append("- Problem Solving: ").append(assessment.getProblemSolvingScore()).append("%\n");
            sb.append("- Communication: ").append(assessment.getCommunicationScore()).append("%\n");
        } else {
            sb.append("- Assessment has not been taken yet.\n");
        }

        sb.append("\nACTIVE TARGET CAREER:\n");
        if (targetCareer != null) {
            sb.append("- Title: ").append(targetCareer.getTitle()).append("\n");
            sb.append("- Sector: ").append(targetCareer.getSector()).append("\n");
            sb.append("- Domain: ").append(targetCareer.getDomain()).append("\n");
            sb.append("- Experience Level: ").append(targetCareer.getExperienceLevel()).append("\n");
            sb.append("- Salary Range: ").append(targetCareer.getSalaryRange()).append("\n");
            sb.append("- Role Summary: ").append(targetCareer.getWhatTheyDo()).append("\n");
        } else {
            sb.append("- No specific target career selected yet.\n");
        }

        if (recommendations != null && !recommendations.isEmpty()) {
            sb.append("\nTOP CAREER RECOMMENDATIONS:\n");
            for (int i = 0; i < Math.min(3, recommendations.size()); i++) {
                CareerMatchResponseDto rec = recommendations.get(i);
                sb.append(i + 1).append(". ").append(rec.getTitle())
                  .append(" (").append(rec.getMatchPercentage()).append("% Match) - ")
                  .append(rec.getExplanation()).append("\n");
            }
        }

        if (skillGap != null) {
            sb.append("\nSKILL GAP ANALYSIS (Career Readiness: ").append(skillGap.getReadinessPercentage()).append("%):\n");
            sb.append("- Strong/Acquired Skills: ");
            if (skillGap.getStrongSkills() != null && !skillGap.getStrongSkills().isEmpty()) {
                List<String> sList = new ArrayList<>();
                for (SkillGapItemDto item : skillGap.getStrongSkills()) sList.add(item.getSkillName());
                sb.append(String.join(", ", sList)).append("\n");
            } else {
                sb.append("None yet\n");
            }

            sb.append("- Needs Improvement: ");
            if (skillGap.getImproveSkills() != null && !skillGap.getImproveSkills().isEmpty()) {
                List<String> nList = new ArrayList<>();
                for (SkillGapItemDto item : skillGap.getImproveSkills()) nList.add(item.getSkillName());
                sb.append(String.join(", ", nList)).append("\n");
            } else {
                sb.append("None\n");
            }

            sb.append("- Missing Skills to Learn: ");
            if (skillGap.getMissingSkills() != null && !skillGap.getMissingSkills().isEmpty()) {
                List<String> mList = new ArrayList<>();
                for (SkillGapItemDto item : skillGap.getMissingSkills()) mList.add(item.getSkillName() + " (" + item.getImportance() + " priority)");
                sb.append(String.join(", ", mList)).append("\n");
            } else {
                sb.append("None\n");
            }
        }

        if (roadmap != null && !roadmap.isEmpty()) {
            sb.append("\nCAREER ROADMAP PHASES:\n");
            for (RoadmapStepDto step : roadmap) {
                sb.append("- Phase ").append(step.getPhaseNumber()).append(": ").append(step.getTitle())
                  .append(" [Status: ").append(step.getStatus()).append("] - Skills: ")
                  .append(String.join(", ", step.getSkillsCovered())).append("\n");
            }
        }

        if (resources != null && !resources.isEmpty()) {
            sb.append("\nCURATED REAL LEARNING RESOURCES AVAILABLE IN SYSTEM:\n");
            for (int i = 0; i < Math.min(5, resources.size()); i++) {
                LearningResourceDto res = resources.get(i);
                sb.append("- ").append(res.getTitle()).append(" (Provider: ").append(res.getProvider())
                  .append(", Type: ").append(res.getCategory()).append(", Link: ").append(res.getUrl()).append(")\n");
            }
        }

        return sb.toString();
    }
}
