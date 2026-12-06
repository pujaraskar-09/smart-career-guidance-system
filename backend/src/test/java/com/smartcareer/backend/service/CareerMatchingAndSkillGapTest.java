package com.smartcareer.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.smartcareer.backend.dto.career.CareerMatchResponseDto;
import com.smartcareer.backend.dto.career.SkillGapResponseDto;
import com.smartcareer.backend.entity.Assessment;
import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.CareerSkill;
import com.smartcareer.backend.entity.Skill;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.entity.StudentSkill;
import com.smartcareer.backend.repository.AssessmentRepository;
import com.smartcareer.backend.repository.CareerRepository;
import com.smartcareer.backend.repository.CareerSkillRepository;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.repository.StudentSkillRepository;
import com.smartcareer.backend.util.SkillMatchUtil;

@ExtendWith(MockitoExtension.class)
public class CareerMatchingAndSkillGapTest {

    @Mock
    private CareerRepository careerRepository;

    @Mock
    private CareerSkillRepository careerSkillRepository;

    @Mock
    private StudentSkillRepository studentSkillRepository;

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private AssessmentRepository assessmentRepository;

    private CareerMatchingService careerMatchingService;
    private SkillGapService skillGapService;

    private Student testStudent;
    private Career javaBackendCareer;
    private Skill skillJava;
    private Skill skillSpringBoot;
    private Skill skillDocker;

    @BeforeEach
    void setUp() {
        careerMatchingService = new CareerMatchingService(
            careerRepository,
            careerSkillRepository,
            studentSkillRepository,
            studentRepository,
            assessmentRepository
        );

        skillGapService = new SkillGapService(
            careerRepository,
            careerSkillRepository,
            studentSkillRepository,
            studentRepository
        );

        testStudent = new Student();
        testStudent.setId(1L);
        testStudent.setName("Alice Sharma");
        testStudent.setEmail("alice@example.com");
        testStudent.setDegree("B.Tech");
        testStudent.setBranch("Computer Science");
        testStudent.setCareerGoal("Become a senior backend architect");
        testStudent.setCareerInterests("backend engineering, distributed systems, java");

        javaBackendCareer = new Career();
        javaBackendCareer.setId(10L);
        javaBackendCareer.setName("Java Backend Engineer");
        javaBackendCareer.setSector("Software Engineering & Development");
        javaBackendCareer.setDomain("Backend Engineering");
        javaBackendCareer.setSalaryRange("₹6,50,000 - ₹19,00,000 / year");

        skillJava = new Skill("Java", "TECHNICAL");
        skillJava.setId(101L);

        skillSpringBoot = new Skill("Spring Boot", "TECHNICAL");
        skillSpringBoot.setId(102L);

        skillDocker = new Skill("Docker", "TECHNICAL");
        skillDocker.setId(103L);
    }

    @Test
    void testCareerMatchingWithHighSkillAndProficiencyMatch() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(testStudent));
        when(careerRepository.findAll()).thenReturn(List.of(javaBackendCareer));

        CareerSkill csJava = new CareerSkill(javaBackendCareer, skillJava, "Advanced", "HIGH");
        CareerSkill csSpring = new CareerSkill(javaBackendCareer, skillSpringBoot, "Intermediate", "HIGH");
        CareerSkill csDocker = new CareerSkill(javaBackendCareer, skillDocker, "Beginner", "MEDIUM");

        when(careerSkillRepository.findByCareerId(10L)).thenReturn(List.of(csJava, csSpring, csDocker));

        // Student has Java (Advanced) and Spring Boot (Intermediate)
        StudentSkill ssJava = new StudentSkill();
        ssJava.setStudent(testStudent);
        ssJava.setSkill(skillJava);
        ssJava.setLevel("Advanced");

        StudentSkill ssSpring = new StudentSkill();
        ssSpring.setStudent(testStudent);
        ssSpring.setSkill(skillSpringBoot);
        ssSpring.setLevel("Intermediate");

        when(studentSkillRepository.findAll()).thenReturn(List.of(ssJava, ssSpring));

        // High technical assessment
        Assessment assessment = new Assessment();
        assessment.setStudentId(1L);
        assessment.setTechnicalScore(85);
        assessment.setOverallScore(80);
        when(assessmentRepository.findAll()).thenReturn(List.of(assessment));

        List<CareerMatchResponseDto> matches = careerMatchingService.getDetailedCareerMatches(1L);
        assertNotNull(matches);
        assertEquals(1, matches.size());

        CareerMatchResponseDto match = matches.get(0);
        assertEquals("Java Backend Engineer", match.getTitle());
        assertTrue(match.getMatchPercentage() >= 70, "Should have a high match percentage >= 70% but got: " + match.getMatchPercentage());
        assertEquals(2, match.getMatchingSkillsCount());
        assertEquals(3, match.getTotalRequiredSkills());
        assertTrue(match.getMatchingSkills().contains("Java"));
        assertTrue(match.getMissingSkills().contains("Docker"));
    }

    @Test
    void testCareerMatchingWithZeroSkillsCapped() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(testStudent));
        when(careerRepository.findAll()).thenReturn(List.of(javaBackendCareer));

        CareerSkill csJava = new CareerSkill(javaBackendCareer, skillJava, "Advanced", "HIGH");
        when(careerSkillRepository.findByCareerId(10L)).thenReturn(List.of(csJava));

        // Student has NO skills
        when(studentSkillRepository.findAll()).thenReturn(List.of());
        when(assessmentRepository.findAll()).thenReturn(List.of());

        List<CareerMatchResponseDto> matches = careerMatchingService.getDetailedCareerMatches(1L);
        assertNotNull(matches);
        assertEquals(1, matches.size());

        CareerMatchResponseDto match = matches.get(0);
        assertTrue(match.getMatchPercentage() <= 30, "With 0 matching skills, match must be capped at 30% but was: " + match.getMatchPercentage());
        assertEquals(0, match.getMatchingSkillsCount());
    }

    @Test
    void testCareerMatching_EmptyProfileAndNoAssessmentReturnsEmptyList() {
        Student emptyStudent = new Student();
        emptyStudent.setId(99L);
        emptyStudent.setName("New Student");
        emptyStudent.setEmail("new@example.com");
        // No skills, no interests, no degree, no goals

        when(studentRepository.findById(99L)).thenReturn(Optional.of(emptyStudent));
        when(studentSkillRepository.findAll()).thenReturn(List.of());
        when(assessmentRepository.findAll()).thenReturn(List.of());

        List<CareerMatchResponseDto> matches = careerMatchingService.getDetailedCareerMatches(99L);
        assertNotNull(matches);
        assertTrue(matches.isEmpty(), "Should return empty list for student with zero skills, no assessment, and no interests");
    }

    @Test
    void testCareerMatching_PreliminaryWhenNoAssessment() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(testStudent));
        when(careerRepository.findAll()).thenReturn(List.of(javaBackendCareer));

        CareerSkill csJava = new CareerSkill(javaBackendCareer, skillJava, "Advanced", "HIGH");
        when(careerSkillRepository.findByCareerId(10L)).thenReturn(List.of(csJava));

        // Student has Java skill
        StudentSkill ssJava = new StudentSkill();
        ssJava.setStudent(testStudent);
        ssJava.setSkill(skillJava);
        ssJava.setLevel("Advanced");
        when(studentSkillRepository.findAll()).thenReturn(List.of(ssJava));

        // No assessment completed
        when(assessmentRepository.findAll()).thenReturn(List.of());

        List<CareerMatchResponseDto> matches = careerMatchingService.getDetailedCareerMatches(1L);
        assertNotNull(matches);
        assertEquals(1, matches.size());

        CareerMatchResponseDto match = matches.get(0);
        assertTrue(match.isPreliminary(), "Match should be marked preliminary when assessment is absent");
        assertFalse(match.isAssessmentTaken(), "AssessmentTaken should be false");
        assertEquals(0, match.getAssessmentScoreContribution(), "Assessment contribution should be 0 when not taken");
        assertTrue(match.getSkillScoreContribution() > 0, "Skill score contribution should be > 0");
        assertNotNull(match.getMatchReason());
        assertNotNull(match.getNextSteps());
        assertFalse(match.getNextSteps().isEmpty());
    }

    @Test
    void testCareerMatching_ZeroEvidenceReturnsZeroScore() {
        // Student with no skills and completely different interests
        Student studentArt = new Student();
        studentArt.setId(2L);
        studentArt.setName("Bob Art");
        studentArt.setDegree("B.A.");
        studentArt.setBranch("Fine Arts");
        studentArt.setCareerInterests("painting, sculpture, history");
        studentArt.setCareerGoal("Become an art curator");

        when(studentRepository.findById(2L)).thenReturn(Optional.of(studentArt));
        when(careerRepository.findAll()).thenReturn(List.of(javaBackendCareer));

        CareerSkill csJava = new CareerSkill(javaBackendCareer, skillJava, "Advanced", "HIGH");
        when(careerSkillRepository.findByCareerId(10L)).thenReturn(List.of(csJava));

        when(studentSkillRepository.findAll()).thenReturn(List.of());
        when(assessmentRepository.findAll()).thenReturn(List.of());

        List<CareerMatchResponseDto> matches = careerMatchingService.getDetailedCareerMatches(2L);
        assertNotNull(matches);
        assertEquals(1, matches.size());

        CareerMatchResponseDto match = matches.get(0);
        assertEquals(0, match.getMatchPercentage(), "With zero skills and zero relevant interests, match score should be 0%");
        assertEquals("Emerging / Foundational", match.getRecommendationLevel());
    }

    @Test
    void testSkillGapCategorization() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(testStudent));
        when(careerRepository.findById(10L)).thenReturn(Optional.of(javaBackendCareer));

        // Java requires Advanced, Spring Boot requires Advanced, Docker requires Intermediate
        CareerSkill csJava = new CareerSkill(javaBackendCareer, skillJava, "Advanced", "HIGH");
        CareerSkill csSpring = new CareerSkill(javaBackendCareer, skillSpringBoot, "Advanced", "HIGH");
        CareerSkill csDocker = new CareerSkill(javaBackendCareer, skillDocker, "Intermediate", "MEDIUM");

        when(careerSkillRepository.findByCareerId(10L)).thenReturn(List.of(csJava, csSpring, csDocker));

        // Student has:
        // - Java at Advanced (level 3 >= required 3 -> STRONG)
        // - Spring Boot at Beginner (level 1 < required 3 -> NEEDS_IMPROVEMENT)
        // - Missing Docker -> MISSING
        StudentSkill ssJava = new StudentSkill();
        ssJava.setStudent(testStudent);
        ssJava.setSkill(skillJava);
        ssJava.setLevel("Advanced");

        StudentSkill ssSpring = new StudentSkill();
        ssSpring.setStudent(testStudent);
        ssSpring.setSkill(skillSpringBoot);
        ssSpring.setLevel("Beginner");

        when(studentSkillRepository.findAll()).thenReturn(List.of(ssJava, ssSpring));

        SkillGapResponseDto gap = skillGapService.getDetailedSkillGap(1L, 10L);
        assertNotNull(gap);
        assertEquals(3, gap.getTotalSkillsRequired());
        assertEquals(2, gap.getAcquiredCount());

        // Strong should contain Java
        assertEquals(1, gap.getStrongSkills().size());
        assertEquals("Java", gap.getStrongSkills().get(0).getSkillName());

        // Needs improvement should contain Spring Boot
        assertEquals(1, gap.getImproveSkills().size());
        assertEquals("Spring Boot", gap.getImproveSkills().get(0).getSkillName());

        // Missing should contain Docker
        assertEquals(1, gap.getMissingSkills().size());
        assertEquals("Docker", gap.getMissingSkills().get(0).getSkillName());

        // Readiness = round((1 * 1.0 + 1 * 0.5) / 3 * 100) = round(1.5 / 3 * 100) = 50%
        assertEquals(50, gap.getReadinessPercentage());
        assertEquals(1, gap.getStrongCount());
        assertEquals(1, gap.getImproveCount());
        assertEquals(1, gap.getMissingCount());
        assertEquals("CALCULATED", gap.getStatus());
        assertTrue(gap.isHasStudentSkills());
        assertTrue(gap.isHasCareerRequirements());
    }

    @Test
    void testSkillGap_EquivalentNamesMatchedCorrectly() {
        // Career requires "React.js" and "PostgreSQL"
        Skill skillReactJs = new Skill("React.js", "FRONTEND", "TECHNICAL");
        Skill skillPostgres = new Skill("PostgreSQL", "DATABASE", "TECHNICAL");
        Career frontendCareer = new Career();
        frontendCareer.setId(20L);
        frontendCareer.setTitle("Frontend Developer");

        when(studentRepository.findById(1L)).thenReturn(Optional.of(testStudent));
        when(careerRepository.findById(20L)).thenReturn(Optional.of(frontendCareer));

        CareerSkill csReact = new CareerSkill(frontendCareer, skillReactJs, "Intermediate", "HIGH");
        CareerSkill csDb = new CareerSkill(frontendCareer, skillPostgres, "Intermediate", "HIGH");
        when(careerSkillRepository.findByCareerId(20L)).thenReturn(List.of(csReact, csDb));

        // Student has "React" and "Postgres" (synonyms)
        Skill studentReact = new Skill("React", "FRONTEND", "TECHNICAL");
        Skill studentPg = new Skill("Postgres", "DATABASE", "TECHNICAL");
        StudentSkill ss1 = new StudentSkill();
        ss1.setStudent(testStudent);
        ss1.setSkill(studentReact);
        ss1.setLevel("Intermediate");

        StudentSkill ss2 = new StudentSkill();
        ss2.setStudent(testStudent);
        ss2.setSkill(studentPg);
        ss2.setLevel("Intermediate");

        when(studentSkillRepository.findAll()).thenReturn(List.of(ss1, ss2));

        SkillGapResponseDto gap = skillGapService.getDetailedSkillGap(1L, 20L);
        assertNotNull(gap);
        assertEquals(2, gap.getTotalSkillsRequired());
        assertEquals(2, gap.getStrongSkills().size(), "Both React.js and PostgreSQL should match React and Postgres");
        assertEquals(0, gap.getMissingSkills().size());
        assertEquals(100, gap.getReadinessPercentage());
    }

    @Test
    void testSkillGap_NoFalseSubstringMatches_JavaDoesNotMatchJavaScript() {
        // Career requires JavaScript
        Skill skillJs = new Skill("JavaScript", "FRONTEND", "TECHNICAL");
        Career jsCareer = new Career();
        jsCareer.setId(30L);
        jsCareer.setTitle("JavaScript Developer");

        when(studentRepository.findById(1L)).thenReturn(Optional.of(testStudent));
        when(careerRepository.findById(30L)).thenReturn(Optional.of(jsCareer));

        CareerSkill csJs = new CareerSkill(jsCareer, skillJs, "Intermediate", "HIGH");
        when(careerSkillRepository.findByCareerId(30L)).thenReturn(List.of(csJs));

        // Student has Java, NOT JavaScript
        StudentSkill ssJava = new StudentSkill();
        ssJava.setStudent(testStudent);
        ssJava.setSkill(skillJava);
        ssJava.setLevel("Advanced");

        when(studentSkillRepository.findAll()).thenReturn(List.of(ssJava));

        SkillGapResponseDto gap = skillGapService.getDetailedSkillGap(1L, 30L);
        assertNotNull(gap);
        assertEquals(1, gap.getTotalSkillsRequired());
        assertEquals(0, gap.getStrongSkills().size(), "Java must NEVER match JavaScript");
        assertEquals(1, gap.getMissingSkills().size(), "JavaScript must be marked missing / not recorded");
        assertEquals(0, gap.getReadinessPercentage());
    }

    @Test
    void testSkillGap_DeduplicatesMultipleCareerSkillEntries() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(testStudent));
        when(careerRepository.findById(10L)).thenReturn(Optional.of(javaBackendCareer));

        // Suppose database contains duplicate entries for Java
        CareerSkill csJava1 = new CareerSkill(javaBackendCareer, skillJava, "Intermediate", "HIGH");
        CareerSkill csJava2 = new CareerSkill(javaBackendCareer, skillJava, "Advanced", "HIGH");
        when(careerSkillRepository.findByCareerId(10L)).thenReturn(List.of(csJava1, csJava2));

        StudentSkill ssJava = new StudentSkill();
        ssJava.setStudent(testStudent);
        ssJava.setSkill(skillJava);
        ssJava.setLevel("Advanced");
        when(studentSkillRepository.findAll()).thenReturn(List.of(ssJava));

        SkillGapResponseDto gap = skillGapService.getDetailedSkillGap(1L, 10L);
        assertNotNull(gap);
        assertEquals(1, gap.getTotalSkillsRequired(), "Duplicate Java skill must be deduplicated to 1 required skill");
        assertEquals(1, gap.getStrongSkills().size());
        assertEquals(100, gap.getReadinessPercentage());
    }

    @Test
    void testSkillGap_EmptyStudentProfile_ReturnsHonestState() {
        Student emptyStudent = new Student();
        emptyStudent.setId(99L);
        emptyStudent.setName("No Skill Student");

        when(studentRepository.findById(99L)).thenReturn(Optional.of(emptyStudent));
        when(careerRepository.findById(10L)).thenReturn(Optional.of(javaBackendCareer));

        CareerSkill csJava = new CareerSkill(javaBackendCareer, skillJava, "Advanced", "HIGH");
        when(careerSkillRepository.findByCareerId(10L)).thenReturn(List.of(csJava));
        when(studentSkillRepository.findAll()).thenReturn(List.of());

        SkillGapResponseDto gap = skillGapService.getDetailedSkillGap(99L, 10L);
        assertNotNull(gap);
        assertEquals("NO_STUDENT_SKILLS", gap.getStatus());
        assertFalse(gap.isHasStudentSkills());
        assertEquals(0, gap.getReadinessPercentage());
        assertNotNull(gap.getReadinessExplanation());
    }

    @Test
    void testSkillGap_EmptyCareerRequirements_ReturnsHonestState() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(testStudent));
        when(careerRepository.findById(10L)).thenReturn(Optional.of(javaBackendCareer));
        when(careerSkillRepository.findByCareerId(10L)).thenReturn(List.of());

        StudentSkill ssJava = new StudentSkill();
        ssJava.setStudent(testStudent);
        ssJava.setSkill(skillJava);
        ssJava.setLevel("Advanced");
        when(studentSkillRepository.findAll()).thenReturn(List.of(ssJava));

        SkillGapResponseDto gap = skillGapService.getDetailedSkillGap(1L, 10L);
        assertNotNull(gap);
        assertEquals("NO_REQUIREMENTS", gap.getStatus());
        assertFalse(gap.isHasCareerRequirements());
        assertEquals(0, gap.getReadinessPercentage());
        assertNotNull(gap.getReadinessExplanation());
    }

    @Test
    void testSkillMatchUtil_DirectVerification() {
        assertTrue(SkillMatchUtil.isMatch("React", "React.js"));
        assertTrue(SkillMatchUtil.isMatch("reactjs", "React"));
        assertTrue(SkillMatchUtil.isMatch("Node.js", "node"));
        assertTrue(SkillMatchUtil.isMatch("Spring Boot", "SpringBoot"));
        assertTrue(SkillMatchUtil.isMatch("PostgreSQL", "postgres"));
        assertTrue(SkillMatchUtil.isMatch("C#", "csharp"));
        assertTrue(SkillMatchUtil.isMatch("C++", "cpp"));
        assertTrue(SkillMatchUtil.isMatch("Kubernetes", "k8s"));

        // False positive prevention
        assertFalse(SkillMatchUtil.isMatch("Java", "JavaScript"));
        assertFalse(SkillMatchUtil.isMatch("C", "C++"));
        assertFalse(SkillMatchUtil.isMatch("C", "CSS"));
        assertFalse(SkillMatchUtil.isMatch("R", "React"));
    }
}
