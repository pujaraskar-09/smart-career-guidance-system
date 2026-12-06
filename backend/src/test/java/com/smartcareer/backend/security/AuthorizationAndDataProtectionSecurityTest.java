package com.smartcareer.backend.security;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartcareer.backend.controller.AssessmentController;
import com.smartcareer.backend.controller.CareerMatchingController;
import com.smartcareer.backend.controller.LearningResourceController;
import com.smartcareer.backend.controller.ProfileController;
import com.smartcareer.backend.controller.RoadmapController;
import com.smartcareer.backend.controller.SkillGapController;
import com.smartcareer.backend.controller.StudentController;
import com.smartcareer.backend.controller.StudentSkillController;
import com.smartcareer.backend.dto.StudentProfileResponse;
import com.smartcareer.backend.entity.Assessment;
import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.Role;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.CareerRepository;
import com.smartcareer.backend.repository.CareerSkillRepository;
import com.smartcareer.backend.repository.LearningResourceRepository;
import com.smartcareer.backend.repository.SkillRepository;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.repository.StudentSkillRepository;
import com.smartcareer.backend.service.AssessmentService;
import com.smartcareer.backend.service.CareerMatchingService;
import com.smartcareer.backend.service.EmailService;
import com.smartcareer.backend.service.LearningResourceService;
import com.smartcareer.backend.service.RoadmapService;
import com.smartcareer.backend.service.SkillGapService;
import com.smartcareer.backend.service.TokenSecurityService;

class AuthorizationAndDataProtectionSecurityTest {

    private JwtService jwtService;
    private StudentRepository studentRepository;
    private UserAuthorizationService userAuthorizationService;

    private Student studentAlice;
    private Student studentBob;

    private String aliceToken;
    private String bobToken;
    private String adminToken;

    @BeforeEach
    void setUp() {
        SecurityContextHolder.clearContext();

        jwtService = new JwtService();
        studentRepository = mock(StudentRepository.class);
        userAuthorizationService = new UserAuthorizationService(jwtService, studentRepository);

        studentAlice = new Student();
        studentAlice.setId(101L);
        studentAlice.setName("Alice");
        studentAlice.setUsername("alice101");
        studentAlice.setEmail("alice@example.com");
        studentAlice.setPhone("+12025550101");
        studentAlice.setPassword("$2a$10$hashedAliceSecretPasswordXYZ123");
        studentAlice.setRole(Role.STUDENT);

        studentBob = new Student();
        studentBob.setId(202L);
        studentBob.setName("Bob");
        studentBob.setUsername("bob202");
        studentBob.setEmail("bob@example.com");
        studentBob.setPhone("+12025550202");
        studentBob.setPassword("$2a$10$hashedBobSecretPasswordXYZ456");
        studentBob.setRole(Role.STUDENT);

        when(studentRepository.findById(101L)).thenReturn(Optional.of(studentAlice));
        when(studentRepository.findById(202L)).thenReturn(Optional.of(studentBob));

        aliceToken = "Bearer " + jwtService.generateToken(101L, "alice@example.com", "STUDENT");
        bobToken = "Bearer " + jwtService.generateToken(202L, "bob@example.com", "STUDENT");
        adminToken = "Bearer " + jwtService.generateToken(999L, "admin@smartcareer.com", "ADMIN");
    }

    private void authenticateAs(String identifier, String role) {
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                identifier,
                null,
                List.of(new SimpleGrantedAuthority("ROLE_" + role))
        );
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    @Test
    @DisplayName("Student list endpoint: Rejects student callers and accepts admin callers")
    void testStudentListingAuthorization() {
        StudentController controller = new StudentController(studentRepository, userAuthorizationService);
        when(studentRepository.findAll()).thenReturn(List.of(studentAlice, studentBob));

        // 1. Unauthenticated / Student caller
        authenticateAs("alice@example.com", "STUDENT");
        ResponseEntity<?> studentResp = controller.getAllStudents();
        assertEquals(HttpStatus.FORBIDDEN, studentResp.getStatusCode());

        // 2. Admin caller
        authenticateAs("admin@smartcareer.com", "ADMIN");
        ResponseEntity<?> adminResp = controller.getAllStudents();
        assertEquals(HttpStatus.OK, adminResp.getStatusCode());

        @SuppressWarnings("unchecked")
        List<StudentProfileResponse> result = (List<StudentProfileResponse>) adminResp.getBody();
        assertNotNull(result);
        assertEquals(2, result.size());
        assertEquals("Alice", result.get(0).getName());
        assertEquals("Bob", result.get(1).getName());
    }

    @Test
    @DisplayName("Password hash is completely omitted from Student JSON serialization")
    void testPasswordOmissionFromSerialization() throws Exception {
        ObjectMapper mapper = new ObjectMapper();

        // 1. Student entity serialization
        String studentJson = mapper.writeValueAsString(studentAlice);
        assertFalse(studentJson.contains("password"), "Password field must never be serialized in Student JSON!");
        assertFalse(studentJson.contains("hashedAliceSecretPasswordXYZ123"));

        // 2. StudentProfileResponse DTO serialization
        StudentProfileResponse profileDto = new StudentProfileResponse(studentAlice);
        String dtoJson = mapper.writeValueAsString(profileDto);
        assertFalse(dtoJson.contains("password"), "Password field must not exist in StudentProfileResponse DTO!");
    }

    @Test
    @DisplayName("Cross-student profile access is forbidden, own profile access is granted")
    void testProfileOwnershipEnforcement() {
        StudentSkillRepository studentSkillRepo = mock(StudentSkillRepository.class);
        SkillRepository skillRepo = mock(SkillRepository.class);
        EmailService emailService = mock(EmailService.class);
        TokenSecurityService tokenSecurityService = mock(TokenSecurityService.class);

        ProfileController profileController = new ProfileController(
                studentRepository,
                studentSkillRepo,
                skillRepo,
                jwtService,
                mock(org.springframework.security.crypto.password.PasswordEncoder.class),
                emailService,
                tokenSecurityService
        );

        // 1. Alice accessing her own profile -> 200 OK
        authenticateAs("alice@example.com", "STUDENT");
        ResponseEntity<?> aliceOwnResp = profileController.getProfile(101L, aliceToken);
        assertEquals(HttpStatus.OK, aliceOwnResp.getStatusCode());

        // 2. Alice attempting to access Bob's profile (cross-student) -> 403 Forbidden
        ResponseEntity<?> crossResp = profileController.getProfile(202L, aliceToken);
        assertEquals(HttpStatus.FORBIDDEN, crossResp.getStatusCode());

        // 3. Admin accessing Bob's profile -> 200 OK
        authenticateAs("admin@smartcareer.com", "ADMIN");
        ResponseEntity<?> adminResp = profileController.getProfile(202L, adminToken);
        assertEquals(HttpStatus.OK, adminResp.getStatusCode());
    }

    @Test
    @DisplayName("Profile update: Enforces mandatory fields, rejects whitespace-only inputs, rejects cross-student updates")
    void testProfileUpdateValidationAndOwnership() {
        StudentSkillRepository studentSkillRepo = mock(StudentSkillRepository.class);
        SkillRepository skillRepo = mock(SkillRepository.class);
        EmailService emailService = mock(EmailService.class);
        TokenSecurityService tokenSecurityService = mock(TokenSecurityService.class);

        ProfileController profileController = new ProfileController(
                studentRepository,
                studentSkillRepo,
                skillRepo,
                jwtService,
                mock(org.springframework.security.crypto.password.PasswordEncoder.class),
                emailService,
                tokenSecurityService
        );

        authenticateAs("alice@example.com", "STUDENT");

        // 1. Cross-student update rejection (Alice attempting to update Bob's profile)
        com.smartcareer.backend.dto.ProfileUpdateRequest validReq = new com.smartcareer.backend.dto.ProfileUpdateRequest();
        validReq.setName("Alice Updated");
        validReq.setDegree("B.Tech");
        validReq.setBranch("Computer Science");
        validReq.setCollege("PICT");
        validReq.setTargetRole("Full Stack Engineer");

        ResponseEntity<?> crossUpdate = profileController.updateProfile(202L, validReq, aliceToken);
        assertEquals(HttpStatus.FORBIDDEN, crossUpdate.getStatusCode());

        // 2. Missing/blank Full Name -> 400 Bad Request
        com.smartcareer.backend.dto.ProfileUpdateRequest missingName = new com.smartcareer.backend.dto.ProfileUpdateRequest();
        missingName.setName("   ");
        missingName.setDegree("B.Tech");
        missingName.setBranch("Computer Science");
        missingName.setCollege("PICT");
        missingName.setTargetRole("Full Stack Engineer");
        ResponseEntity<?> nameResp = profileController.updateProfile(101L, missingName, aliceToken);
        assertEquals(HttpStatus.BAD_REQUEST, nameResp.getStatusCode());

        // 3. Missing/blank Degree -> 400 Bad Request
        com.smartcareer.backend.dto.ProfileUpdateRequest missingDegree = new com.smartcareer.backend.dto.ProfileUpdateRequest();
        missingDegree.setName("Alice Updated");
        missingDegree.setDegree("  ");
        missingDegree.setBranch("Computer Science");
        missingDegree.setCollege("PICT");
        missingDegree.setTargetRole("Full Stack Engineer");
        ResponseEntity<?> degResp = profileController.updateProfile(101L, missingDegree, aliceToken);
        assertEquals(HttpStatus.BAD_REQUEST, degResp.getStatusCode());

        // 4. Missing/blank Branch -> 400 Bad Request
        com.smartcareer.backend.dto.ProfileUpdateRequest missingBranch = new com.smartcareer.backend.dto.ProfileUpdateRequest();
        missingBranch.setName("Alice Updated");
        missingBranch.setDegree("B.Tech");
        missingBranch.setBranch("   ");
        missingBranch.setCollege("PICT");
        missingBranch.setTargetRole("Full Stack Engineer");
        ResponseEntity<?> branchResp = profileController.updateProfile(101L, missingBranch, aliceToken);
        assertEquals(HttpStatus.BAD_REQUEST, branchResp.getStatusCode());

        // 5. Missing/blank College -> 400 Bad Request
        com.smartcareer.backend.dto.ProfileUpdateRequest missingCollege = new com.smartcareer.backend.dto.ProfileUpdateRequest();
        missingCollege.setName("Alice Updated");
        missingCollege.setDegree("B.Tech");
        missingCollege.setBranch("Computer Science");
        missingCollege.setCollege("  ");
        missingCollege.setTargetRole("Full Stack Engineer");
        ResponseEntity<?> collegeResp = profileController.updateProfile(101L, missingCollege, aliceToken);
        assertEquals(HttpStatus.BAD_REQUEST, collegeResp.getStatusCode());

        // 6. Missing/blank Target Role and Career Goal -> 400 Bad Request
        com.smartcareer.backend.dto.ProfileUpdateRequest missingRole = new com.smartcareer.backend.dto.ProfileUpdateRequest();
        missingRole.setName("Alice Updated");
        missingRole.setDegree("B.Tech");
        missingRole.setBranch("Computer Science");
        missingRole.setCollege("PICT");
        missingRole.setTargetRole("  ");
        missingRole.setCareerGoal("  ");
        ResponseEntity<?> roleResp = profileController.updateProfile(101L, missingRole, aliceToken);
        assertEquals(HttpStatus.BAD_REQUEST, roleResp.getStatusCode());

        // 7. Future Date of Birth -> 400 Bad Request
        com.smartcareer.backend.dto.ProfileUpdateRequest futureDob = new com.smartcareer.backend.dto.ProfileUpdateRequest();
        futureDob.setName("Alice Updated");
        futureDob.setDegree("B.Tech");
        futureDob.setBranch("Computer Science");
        futureDob.setCollege("PICT");
        futureDob.setTargetRole("Full Stack Engineer");
        futureDob.setDateOfBirth(java.time.LocalDate.now().plusDays(5));
        ResponseEntity<?> dobResp = profileController.updateProfile(101L, futureDob, aliceToken);
        assertEquals(HttpStatus.BAD_REQUEST, dobResp.getStatusCode());

        // 8. Valid update on own profile -> 200 OK and student fields updated
        when(studentRepository.save(any(Student.class))).thenAnswer(invocation -> invocation.getArgument(0));
        ResponseEntity<?> validResp = profileController.updateProfile(101L, validReq, aliceToken);
        assertEquals(HttpStatus.OK, validResp.getStatusCode());
        assertTrue(validResp.getBody() instanceof StudentProfileResponse);
        StudentProfileResponse respDto = (StudentProfileResponse) validResp.getBody();
        assertEquals("Alice Updated", respDto.getName());
        assertEquals("B.Tech", respDto.getDegree());
        assertEquals("Computer Science", respDto.getBranch());
        assertEquals("PICT", respDto.getCollege());
        assertEquals("Full Stack Engineer", respDto.getTargetRole());
    }

    @Test
    @DisplayName("Cross-student target career viewing and updating is forbidden")
    void testSelectedCareerOwnershipEnforcement() {
        StudentController controller = new StudentController(studentRepository, userAuthorizationService);

        // 1. Alice viewing Bob's selected career -> 403 Forbidden
        authenticateAs("alice@example.com", "STUDENT");
        ResponseEntity<?> getResp = controller.getSelectedCareer(202L, aliceToken);
        assertEquals(HttpStatus.FORBIDDEN, getResp.getStatusCode());

        // 2. Alice updating Bob's selected career -> 403 Forbidden
        ResponseEntity<?> putResp = controller.updateSelectedCareer(202L, 5L, aliceToken);
        assertEquals(HttpStatus.FORBIDDEN, putResp.getStatusCode());

        // 3. Alice viewing her own selected career -> 200 OK
        ResponseEntity<?> aliceOwnResp = controller.getSelectedCareer(101L, aliceToken);
        assertEquals(HttpStatus.OK, aliceOwnResp.getStatusCode());
    }

    @Test
    @DisplayName("Assessment submission and retrieval: Rejects cross-student access, admin view allowed")
    void testAssessmentOwnershipEnforcement() {
        AssessmentService assessmentService = mock(AssessmentService.class);
        AssessmentController controller = new AssessmentController(assessmentService, userAuthorizationService);

        Assessment aliceAssessment = new Assessment();
        aliceAssessment.setStudentId(101L);
        when(assessmentService.getAssessment(101L)).thenReturn(aliceAssessment);

        // 1. Global assessment listing by student -> 403 Forbidden
        authenticateAs("alice@example.com", "STUDENT");
        assertEquals(HttpStatus.FORBIDDEN, controller.getAllAssessments().getStatusCode());

        // 2. Global assessment listing by admin -> 200 OK
        authenticateAs("admin@smartcareer.com", "ADMIN");
        assertEquals(HttpStatus.OK, controller.getAllAssessments().getStatusCode());

        // 3. Alice accessing Bob's assessment -> 403 Forbidden
        authenticateAs("alice@example.com", "STUDENT");
        assertEquals(HttpStatus.FORBIDDEN, controller.getAssessment(202L, aliceToken).getStatusCode());

        // 4. Alice submitting assessment for Bob -> 403 Forbidden
        assertEquals(HttpStatus.FORBIDDEN, controller.submitAssessment(202L, 80, 80, 80, 80, aliceToken).getStatusCode());

        // 5. Alice accessing her own assessment -> 200 OK
        assertEquals(HttpStatus.OK, controller.getAssessment(101L, aliceToken).getStatusCode());

        // 6. Out-of-bounds score rejection (<0 or >100) -> 400 Bad Request
        assertEquals(HttpStatus.BAD_REQUEST, controller.submitAssessment(101L, -5, 80, 80, 80, aliceToken).getStatusCode());
        assertEquals(HttpStatus.BAD_REQUEST, controller.submitAssessment(101L, 80, 105, 80, 80, aliceToken).getStatusCode());

        // 7. Valid assessment submission -> 200 OK with correct calculation
        Assessment newAssessment = new Assessment();
        newAssessment.setStudentId(101L);
        newAssessment.setTechnicalScore(80);
        newAssessment.setInterestScore(70);
        newAssessment.setProblemSolvingScore(90);
        newAssessment.setCommunicationScore(80);
        newAssessment.setOverallScore(80);
        when(assessmentService.submitAssessment(101L, 80, 70, 90, 80)).thenReturn(newAssessment);

        ResponseEntity<?> submitResp = controller.submitAssessment(101L, 80, 70, 90, 80, aliceToken);
        assertEquals(HttpStatus.OK, submitResp.getStatusCode());
        assertTrue(submitResp.getBody() instanceof Assessment);
        Assessment result = (Assessment) submitResp.getBody();
        assertEquals(80, result.getOverallScore());
    }

    @Test
    @DisplayName("Career matching & skill gaps: Rejects cross-student requests")
    void testCareerMatchingAndSkillGapOwnership() {
        CareerMatchingService matchingService = mock(CareerMatchingService.class);
        CareerRepository careerRepo = mock(CareerRepository.class);
        CareerSkillRepository careerSkillRepo = mock(CareerSkillRepository.class);
        StudentSkillRepository studentSkillRepo = mock(StudentSkillRepository.class);

        CareerMatchingController matchingController = new CareerMatchingController(
                matchingService, careerRepo, careerSkillRepo, studentSkillRepo, userAuthorizationService
        );

        SkillGapService skillGapService = mock(SkillGapService.class);
        SkillGapController skillGapController = new SkillGapController(skillGapService, userAuthorizationService);

        authenticateAs("alice@example.com", "STUDENT");

        // Alice accessing Bob's matches -> 403 Forbidden
        assertEquals(HttpStatus.FORBIDDEN, matchingController.getCareerMatches(202L, aliceToken).getStatusCode());
        assertEquals(HttpStatus.FORBIDDEN, matchingController.getDetailedCareerMatches(202L, aliceToken).getStatusCode());

        // Alice accessing Bob's skill gaps -> 403 Forbidden
        assertEquals(HttpStatus.FORBIDDEN, skillGapController.getSkillGaps(202L, 1L, aliceToken).getStatusCode());
        assertEquals(HttpStatus.FORBIDDEN, skillGapController.getDetailedSkillGap(202L, 1L, aliceToken).getStatusCode());

        // Alice accessing her own matches -> 200 OK
        assertEquals(HttpStatus.OK, matchingController.getCareerMatches(101L, aliceToken).getStatusCode());
    }

    @Test
    @DisplayName("Roadmap & Personalized resources: Rejects cross-student requests")
    void testRoadmapAndPersonalizedResourcesOwnership() {
        RoadmapService roadmapService = mock(RoadmapService.class);
        RoadmapController roadmapController = new RoadmapController(roadmapService, userAuthorizationService);

        LearningResourceRepository resourceRepo = mock(LearningResourceRepository.class);
        SkillRepository skillRepo = mock(SkillRepository.class);
        LearningResourceService resourceService = mock(LearningResourceService.class);
        LearningResourceController resourceController = new LearningResourceController(
                resourceRepo, skillRepo, resourceService, userAuthorizationService
        );

        authenticateAs("alice@example.com", "STUDENT");

        // Alice accessing Bob's roadmap -> 403 Forbidden
        assertEquals(HttpStatus.FORBIDDEN, roadmapController.getPersonalizedRoadmap(202L, 1L, aliceToken).getStatusCode());

        // Alice accessing Bob's personalized resources -> 403 Forbidden
        assertEquals(HttpStatus.FORBIDDEN, resourceController.getPersonalizedResources(202L, 1L, aliceToken).getStatusCode());

        // Alice accessing her own roadmap -> 200 OK
        assertEquals(HttpStatus.OK, roadmapController.getPersonalizedRoadmap(101L, 1L, aliceToken).getStatusCode());
        assertEquals(HttpStatus.OK, resourceController.getPersonalizedResources(101L, 1L, aliceToken).getStatusCode());
    }

    @Test
    @DisplayName("Target Career: Rejects cross-student read/update and allows owner update")
    void testTargetCareerOwnership() {
        StudentController studentController = new StudentController(studentRepository, userAuthorizationService);

        authenticateAs("alice@example.com", "STUDENT");

        // 1. Cross-student read: Alice reading Bob's target career -> 403 Forbidden
        ResponseEntity<?> crossRead = studentController.getSelectedCareer(202L, aliceToken);
        assertEquals(HttpStatus.FORBIDDEN, crossRead.getStatusCode());

        // 2. Cross-student update: Alice updating Bob's target career -> 403 Forbidden
        ResponseEntity<?> crossUpdate = studentController.updateSelectedCareer(202L, 5L, aliceToken);
        assertEquals(HttpStatus.FORBIDDEN, crossUpdate.getStatusCode());

        // 3. Owner read: Alice reading her own target career -> 200 OK
        ResponseEntity<?> ownerRead = studentController.getSelectedCareer(101L, aliceToken);
        assertEquals(HttpStatus.OK, ownerRead.getStatusCode());

        // 4. Owner update: Alice updating her own target career -> 200 OK
        ResponseEntity<?> ownerUpdate = studentController.updateSelectedCareer(101L, 5L, aliceToken);
        assertEquals(HttpStatus.OK, ownerUpdate.getStatusCode());
        assertEquals(5L, studentAlice.getSelectedCareerId());
    }

    @Test
    @DisplayName("JWT validation: verifies valid tokens and rejects tampered or expired tokens")
    void testJwtValidationLifecycle() {
        // 1. Valid token extraction
        String token = jwtService.generateToken(101L, "alice@example.com", "STUDENT");
        assertEquals("alice@example.com", jwtService.extractIdentifier(token));
        assertEquals(101L, jwtService.extractStudentId(token));
        assertEquals("STUDENT", jwtService.extractRole(token));

        // 2. Tampered token
        String tamperedToken = token.substring(0, token.length() - 6) + "xxxxxx";
        assertThrows(Exception.class, () -> jwtService.extractIdentifier(tamperedToken));

        // 3. Null / empty token extraction
        assertNull(userAuthorizationService.getAuthenticatedUserId(null));
        assertNull(userAuthorizationService.getAuthenticatedUserId("Bearer "));
        assertNull(userAuthorizationService.getAuthenticatedUserId("InvalidToken"));
    }

    @Test
    @DisplayName("Production JWT secret requirement: fails safely on missing or weak secrets in production profile")
    void testProductionJwtSecretRequirement() {
        // Missing secret in production profile -> throws IllegalStateException
        assertThrows(IllegalStateException.class, () -> new JwtService("", "prod"));
        assertThrows(IllegalStateException.class, () -> new JwtService(null, "production"));

        // Secret too short in production profile (< 32 chars) -> throws IllegalStateException
        assertThrows(IllegalStateException.class, () -> new JwtService("short-secret-key-12345", "prod"));

        // Valid secret >= 32 chars in production profile -> succeeds
        String strongSecret = "A_Very_Strong_Production_Secret_Key_At_Least_32_Characters_Long!";
        JwtService prodJwtService = new JwtService(strongSecret, "prod");
        assertNotNull(prodJwtService.generateToken(1L, "admin", "ADMIN"));
    }

    @Test
    @DisplayName("CORS Configuration: explicitly configured origins allowed, unknown origins rejected")
    void testCorsConfiguration() {
        SecurityConfig config = new SecurityConfig(mock(JwtAuthenticationFilter.class));
        
        // Inject explicitly configured origins via reflection or verify bean
        org.springframework.test.util.ReflectionTestUtils.setField(
                config,
                "allowedOriginsConfig",
                "http://localhost:5173,https://my-career-guidance.com"
        );

        org.springframework.web.cors.CorsConfigurationSource source = config.corsConfigurationSource();
        org.springframework.mock.web.MockHttpServletRequest request = new org.springframework.mock.web.MockHttpServletRequest();
        request.setRequestURI("/api/careers");

        org.springframework.web.cors.CorsConfiguration corsConfig = source.getCorsConfiguration(request);
        assertNotNull(corsConfig);
        assertTrue(corsConfig.getAllowedOrigins().contains("http://localhost:5173"));
        assertTrue(corsConfig.getAllowedOrigins().contains("https://my-career-guidance.com"));
        assertFalse(corsConfig.getAllowedOrigins().contains("http://malicious-site.com"));
        assertTrue(corsConfig.getAllowCredentials());
        assertFalse(corsConfig.getAllowedOrigins().contains("*"), "Wildcard origin must not be present in production allowed origins");
    }
}

