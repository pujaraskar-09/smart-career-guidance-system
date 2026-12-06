package com.smartcareer.backend.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.smartcareer.backend.dto.career.CareerMatchResponseDto;
import com.smartcareer.backend.entity.Assessment;
import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.CareerSkill;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.entity.StudentSkill;
import com.smartcareer.backend.repository.AssessmentRepository;
import com.smartcareer.backend.repository.CareerRepository;
import com.smartcareer.backend.repository.CareerSkillRepository;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.repository.StudentSkillRepository;
import com.smartcareer.backend.util.SkillMatchUtil;

@Service
public class CareerMatchingService {

    private final CareerRepository careerRepository;
    private final CareerSkillRepository careerSkillRepository;
    private final StudentSkillRepository studentSkillRepository;
    private final StudentRepository studentRepository;
    private final AssessmentRepository assessmentRepository;

    public CareerMatchingService(
            CareerRepository careerRepository,
            CareerSkillRepository careerSkillRepository,
            StudentSkillRepository studentSkillRepository,
            StudentRepository studentRepository,
            AssessmentRepository assessmentRepository) {

        this.careerRepository = careerRepository;
        this.careerSkillRepository = careerSkillRepository;
        this.studentSkillRepository = studentSkillRepository;
        this.studentRepository = studentRepository;
        this.assessmentRepository = assessmentRepository;
    }

    /**
     * Legacy string-based response for backward compatibility.
     */
    public List<String> getCareerMatches(Long studentId) {
        List<CareerMatchResponseDto> detailed = getDetailedCareerMatches(studentId);
        List<String> results = new ArrayList<>();
        for (CareerMatchResponseDto dto : detailed) {
            results.add(dto.getTitle() + " - " + dto.getMatchPercentage() + "% Match");
        }
        return results;
    }

    /**
     * Deterministic, explainable multi-factor career matching algorithm:
     * - 40% = Skill coverage (ratio of required skills matched)
     * - 25% = Proficiency match (student level vs required level)
     * - 20% = Interests & domain alignment (profile interests/careerGoal/degree)
     * - 15% = Assessment score alignment (normalized technical/overall scores)
     * Output normalized to 0-100%, sorted descending.
     */
    public List<CareerMatchResponseDto> getDetailedCareerMatches(Long studentId) {
        Student student = studentRepository.findById(studentId).orElse(null);
        if (student == null) {
            return Collections.emptyList();
        }

        List<Career> careers = careerRepository.findAll();
        List<StudentSkill> studentSkillsList = studentSkillRepository.findAll()
                .stream()
                .filter(ss -> ss.getStudent() != null && ss.getStudent().getId().equals(studentId))
                .toList();

        // Extract skills and proficiency levels from both StudentSkill table and profile string
        Map<String, String> userSkillLevels = new HashMap<>();
        for (StudentSkill ss : studentSkillsList) {
            if (ss.getSkill() != null && ss.getSkill().getName() != null) {
                String lvl = ss.getLevel() != null && !ss.getLevel().isBlank() ? ss.getLevel().trim() : "Intermediate";
                userSkillLevels.put(ss.getSkill().getName().trim().toLowerCase(), lvl);
            }
        }
        if (student.getSkills() != null && !student.getSkills().trim().isEmpty()) {
            for (String s : student.getSkills().split(",")) {
                String clean = s.trim().toLowerCase();
                if (!clean.isEmpty() && !userSkillLevels.containsKey(clean)) {
                    userSkillLevels.put(clean, "Intermediate");
                }
            }
        }

        // Assessment scores
        Assessment assessment = assessmentRepository.findAll().stream()
                .filter(a -> a.getStudentId() != null && a.getStudentId().equals(studentId))
                .findFirst()
                .orElse(null);

        String interestsStr = (
            (student.getInterests() != null ? student.getInterests() : "") + " " +
            (student.getCareerInterests() != null ? student.getCareerInterests() : "") + " " +
            (student.getCareerGoal() != null ? student.getCareerGoal() : "") + " " +
            (student.getTargetRole() != null ? student.getTargetRole() : "") + " " +
            (student.getDegree() != null ? student.getDegree() : "") + " " +
            (student.getBranch() != null ? student.getBranch() : "")
        ).toLowerCase();

        // If student has completely empty profile (no skills, no assessment, no interests/goal/degree)
        boolean hasSkills = !userSkillLevels.isEmpty();
        boolean hasAssessment = (assessment != null && assessment.getOverallScore() > 0);
        boolean hasInterests = !interestsStr.trim().isEmpty();

        if (!hasSkills && !hasAssessment && !hasInterests) {
            return Collections.emptyList();
        }

        List<CareerMatchResponseDto> results = new ArrayList<>();

        for (Career career : careers) {
            List<CareerSkill> requiredSkills = careerSkillRepository.findByCareerId(career.getId());
            if (requiredSkills.isEmpty()) {
                continue;
            }

            int totalRequired = requiredSkills.size();
            List<String> matchedSkillNames = new ArrayList<>();
            List<String> missingSkillNames = new ArrayList<>();

            double proficiencySumRatio = 0.0;
            int highImportanceTotal = 0;
            int highImportanceMatched = 0;

            for (CareerSkill cs : requiredSkills) {
                if (cs.getSkill() == null) continue;
                String reqName = cs.getSkill().getName().trim().toLowerCase();
                boolean isHigh = "HIGH".equalsIgnoreCase(cs.getImportance());
                if (isHigh) highImportanceTotal++;

                String studentLevel = null;
                for (Map.Entry<String, String> entry : userSkillLevels.entrySet()) {
                    if (SkillMatchUtil.isMatch(entry.getKey(), reqName)) {
                        studentLevel = entry.getValue();
                        break;
                    }
                }

                if (studentLevel != null) {
                    matchedSkillNames.add(cs.getSkill().getName());
                    if (isHigh) highImportanceMatched++;

                    int sVal = getLevelValue(studentLevel);
                    int rVal = getLevelValue(cs.getRequiredLevel());
                    if (sVal >= rVal) {
                        proficiencySumRatio += 1.0;
                    } else {
                        proficiencySumRatio += ((double) sVal / Math.max(1, rVal));
                    }
                } else {
                    missingSkillNames.add(cs.getSkill().getName());
                }
            }

            // 1. Skill Coverage (up to 40%)
            double baseCoverage = totalRequired > 0 ? ((double) matchedSkillNames.size() / totalRequired) : 0.0;
            double highCoverage = highImportanceTotal > 0 ? ((double) highImportanceMatched / highImportanceTotal) : baseCoverage;
            double skillScore = (highCoverage * 0.25 + baseCoverage * 0.15) * 100.0; // max 40.0

            // 2. Proficiency Match (up to 25%)
            double proficiencyScore = totalRequired > 0 ? (proficiencySumRatio / totalRequired) * 25.0 : 0.0; // max 25.0

            // 3. Interests & Domain Alignment (up to 20%)
            double interestScore = 0.0;
            String titleLow = career.getTitle() != null ? career.getTitle().toLowerCase() : "";
            String sectorLow = career.getSector() != null ? career.getSector().toLowerCase() : "";
            String domainLow = career.getDomain() != null ? career.getDomain().toLowerCase() : "";

            if (!titleLow.isEmpty() && interestsStr.contains(titleLow)) {
                interestScore += 10.0;
            } else {
                // partial title match
                for (String word : titleLow.split("\\s+")) {
                    if (word.length() > 3 && interestsStr.contains(word)) {
                        interestScore += 4.0;
                        break;
                    }
                }
            }

            if (!domainLow.isEmpty() && interestsStr.contains(domainLow)) {
                interestScore += 5.0;
            }
            if (!sectorLow.isEmpty() && interestsStr.contains(sectorLow)) {
                interestScore += 3.0;
            }

            // Tech degree bonus (Computer Science, IT, MCA, etc.)
            if (interestsStr.contains("computer") || interestsStr.contains("information technology") ||
                interestsStr.contains("software") || interestsStr.contains("data") ||
                interestsStr.contains("b.tech") || interestsStr.contains("bca") || interestsStr.contains("mca")) {
                interestScore += 2.0;
            }
            if (interestScore > 20.0) interestScore = 20.0;

            // 4. Assessment Alignment (up to 15%)
            boolean assessmentTaken = (assessment != null && assessment.getOverallScore() > 0);
            double assessmentScore = 0.0;
            if (assessmentTaken) {
                int overall = assessment.getOverallScore();
                int tech = assessment.getTechnicalScore();
                double blended = (overall * 0.5) + (tech * 0.5);
                assessmentScore = (blended / 100.0) * 15.0;
            }

            // Final Composite Percentage - grounded in real evidence
            int finalPercentage = (int) Math.round(skillScore + proficiencyScore + interestScore + assessmentScore);
            if (finalPercentage > 98) finalPercentage = 98;
            if (finalPercentage < 0) finalPercentage = 0;

            // If user has zero matching skills, cap realistically at 30%
            if (matchedSkillNames.isEmpty() && finalPercentage > 30) {
                finalPercentage = 30;
            }

            CareerMatchResponseDto dto = new CareerMatchResponseDto();
            dto.setCareerId(career.getId());
            dto.setTitle(career.getTitle());
            dto.setSector(career.getSector());
            dto.setDomain(career.getDomain());
            dto.setDescription(career.getDescription());
            dto.setMatchPercentage(finalPercentage);
            dto.setMatchingSkillsCount(matchedSkillNames.size());
            dto.setTotalRequiredSkills(totalRequired);
            dto.setMatchingSkills(matchedSkillNames);
            dto.setMissingSkills(missingSkillNames);
            dto.setSalaryRange(career.getSalaryRange());

            // Real evidence breakdown
            dto.setAssessmentTaken(assessmentTaken);
            dto.setPreliminary(!assessmentTaken);
            dto.setSkillScoreContribution((int) Math.round(skillScore));
            dto.setProficiencyScoreContribution((int) Math.round(proficiencyScore));
            dto.setInterestScoreContribution((int) Math.round(interestScore));
            dto.setAssessmentScoreContribution((int) Math.round(assessmentScore));

            boolean isCurrent = student.getSelectedCareerId() != null && student.getSelectedCareerId().equals(career.getId());
            dto.setCurrentTarget(isCurrent);

            if (finalPercentage >= 75) {
                dto.setRecommendationLevel("Top Match");
            } else if (finalPercentage >= 50) {
                dto.setRecommendationLevel("Strong Match");
            } else if (finalPercentage >= 25) {
                dto.setRecommendationLevel("Potential Match");
            } else {
                dto.setRecommendationLevel("Emerging / Foundational");
            }

            // Generate human-friendly explanation
            StringBuilder explanation = new StringBuilder();
            if (matchedSkillNames.isEmpty()) {
                explanation.append("Emerging career pathway. You currently have 0 of ")
                           .append(totalRequired)
                           .append(" required skills. Focus on acquiring foundational skills like ")
                           .append(missingSkillNames.stream().limit(2).collect(Collectors.joining(", ")))
                           .append(" to build compatibility.");
            } else {
                explanation.append("Compatible match based on ")
                           .append(matchedSkillNames.size())
                           .append(" acquired skill(s): ")
                           .append(matchedSkillNames.stream().limit(3).collect(Collectors.joining(", ")))
                           .append(". ");
                if (!missingSkillNames.isEmpty()) {
                    explanation.append("Priority gaps to bridge: ")
                               .append(missingSkillNames.stream().limit(2).collect(Collectors.joining(" and ")))
                               .append(".");
                }
            }
            if (!assessmentTaken) {
                explanation.append(" (Preliminary: Career Assessment pending)");
            }
            dto.setExplanation(explanation.toString().trim());

            // Generate evidence-grounded matchReason
            StringBuilder reason = new StringBuilder();
            if (!matchedSkillNames.isEmpty()) {
                reason.append("Matched ")
                      .append(matchedSkillNames.size())
                      .append(" of your demonstrated skills: ")
                      .append(String.join(", ", matchedSkillNames))
                      .append(". ");
            }
            if (interestScore > 4.0) {
                String focus = student.getTargetRole() != null && !student.getTargetRole().isBlank()
                        ? student.getTargetRole()
                        : (student.getBranch() != null && !student.getBranch().isBlank() ? student.getBranch() : "profile interests");
                reason.append("Aligned with your stated focus in ")
                      .append(focus)
                      .append(". ");
            }
            if (assessmentTaken) {
                reason.append("Validated by your Career Assessment results (Technical: ")
                      .append(assessment.getTechnicalScore())
                      .append("%, Overall: ")
                      .append(assessment.getOverallScore())
                      .append("%).");
            } else {
                reason.append("Career Assessment is pending — taking it will integrate verified aptitude scores.");
            }
            dto.setMatchReason(reason.toString().trim());

            // Actionable next steps
            List<String> nextSteps = new ArrayList<>();
            if (!missingSkillNames.isEmpty()) {
                nextSteps.add("Acquire priority skills: " + missingSkillNames.stream().limit(3).collect(Collectors.joining(", ")));
            }
            if (!assessmentTaken) {
                nextSteps.add("Complete Career Assessment to evaluate technical and logical aptitude (+15% evaluation)");
            }
            nextSteps.add("Review the 7-phase roadmap and curated learning resources for " + career.getTitle());
            dto.setNextSteps(nextSteps);

            results.add(dto);
        }

        // Sort descending by match percentage
        results.sort((a, b) -> Integer.compare(b.getMatchPercentage(), a.getMatchPercentage()));
        return results;
    }

    private int getLevelValue(String level) {
        if (level == null) return 1;
        switch (level.trim().toLowerCase()) {
            case "expert":
                return 4;
            case "advanced":
            case "strong":
                return 3;
            case "intermediate":
                return 2;
            case "beginner":
            default:
                return 1;
        }
    }
}
