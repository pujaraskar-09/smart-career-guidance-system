package com.smartcareer.backend.service;

import java.lang.reflect.Field;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.Optional;

import jakarta.servlet.http.HttpServletRequest;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.smartcareer.backend.controller.ProfileController;
import com.smartcareer.backend.entity.PasswordChangeToken;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.PasswordChangeTokenRepository;
import com.smartcareer.backend.repository.SkillRepository;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.repository.StudentSkillRepository;
import com.smartcareer.backend.security.JwtService;

class PasswordChangeVerificationFlowTest {

    private StudentRepository studentRepo;
    private StudentSkillRepository studentSkillRepo;
    private SkillRepository skillRepo;
    private JwtService jwtService;
    private PasswordEncoder passwordEncoder;
    private EmailService emailService;
    private PasswordChangeTokenRepository passwordChangeTokenRepo;
    private TokenSecurityService tokenSecurityService;
    private ProfileController profileController;

    private Student testStudent;
    private String oldEncodedPassword;

    @BeforeEach
    void setUp() throws Exception {
        studentRepo = mock(StudentRepository.class);
        studentSkillRepo = mock(StudentSkillRepository.class);
        skillRepo = mock(SkillRepository.class);
        jwtService = mock(JwtService.class);
        passwordEncoder = new BCryptPasswordEncoder();
        emailService = mock(EmailService.class);
        passwordChangeTokenRepo = mock(PasswordChangeTokenRepository.class);

        tokenSecurityService = new TokenSecurityService(
                mock(com.smartcareer.backend.repository.EmailVerificationTokenRepository.class),
                mock(com.smartcareer.backend.repository.PasswordResetTokenRepository.class),
                passwordChangeTokenRepo,
                studentRepo
        );

        profileController = new ProfileController(
                studentRepo,
                studentSkillRepo,
                skillRepo,
                jwtService,
                passwordEncoder,
                emailService,
                tokenSecurityService
        );

        Field field = ProfileController.class.getDeclaredField("appFrontendUrl");
        field.setAccessible(true);
        field.set(profileController, "http://localhost:5174");

        when(emailService.isConfigured()).thenReturn(true);

        oldEncodedPassword = passwordEncoder.encode("OldPassword@123");
        testStudent = new Student();
        testStudent.setId(50L);
        testStudent.setName("Puja Raskar");
        testStudent.setEmail("pujaraskar2005@gmail.com");
        testStudent.setPassword(oldEncodedPassword);

        when(studentRepo.findById(50L)).thenReturn(Optional.of(testStudent));
        when(jwtService.extractStudentId("valid-jwt-token")).thenReturn(50L);
    }

    @Test
    @DisplayName("Mobile Wi-Fi Origin: Verification link must dynamically use http://10.82.120.123:5174")
    void testMobileOriginGeneratesCorrectVerificationUrl() {
        HttpServletRequest request = mock(HttpServletRequest.class);
        when(request.getHeader("Origin")).thenReturn("http://10.82.120.123:5174");

        when(passwordChangeTokenRepo.save(any(PasswordChangeToken.class))).thenAnswer(i -> i.getArgument(0));

        Map<String, String> body = Map.of(
                "currentPassword", "OldPassword@123",
                "newPassword", "NewSecurePassword@2026",
                "confirmPassword", "NewSecurePassword@2026"
        );

        ResponseEntity<?> response = profileController.requestPasswordChange(body, "Bearer valid-jwt-token", request);
        assertEquals(HttpStatus.OK, response.getStatusCode());

        ArgumentCaptor<String> urlCaptor = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendPasswordChangeVerificationEmail(
                eq("pujaraskar2005@gmail.com"),
                eq("Puja Raskar"),
                urlCaptor.capture()
        );

        String sentUrl = urlCaptor.getValue();
        assertNotNull(sentUrl);
        assertTrue(sentUrl.startsWith("http://10.82.120.123:5174/verify-password-change?token="),
                "Sent URL must dynamically resolve to the mobile LAN origin: " + sentUrl);
    }

    @Test
    @DisplayName("Desktop Localhost Origin: Verification link dynamically uses http://localhost:5174")
    void testLocalhostOriginGeneratesCorrectVerificationUrl() {
        HttpServletRequest request = mock(HttpServletRequest.class);
        when(request.getHeader("Origin")).thenReturn("http://localhost:5174");

        when(passwordChangeTokenRepo.save(any(PasswordChangeToken.class))).thenAnswer(i -> i.getArgument(0));

        Map<String, String> body = Map.of(
                "currentPassword", "OldPassword@123",
                "newPassword", "NewSecurePassword@2026",
                "confirmPassword", "NewSecurePassword@2026"
        );

        ResponseEntity<?> response = profileController.requestPasswordChange(body, "Bearer valid-jwt-token", request);
        assertEquals(HttpStatus.OK, response.getStatusCode());

        ArgumentCaptor<String> urlCaptor = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendPasswordChangeVerificationEmail(
                eq("pujaraskar2005@gmail.com"),
                eq("Puja Raskar"),
                urlCaptor.capture()
        );

        String sentUrl = urlCaptor.getValue();
        assertTrue(sentUrl.startsWith("http://localhost:5174/verify-password-change?token="),
                "Sent URL must resolve to localhost origin: " + sentUrl);
    }

    @Test
    @DisplayName("Verify Password Change Token: Success updates password and marks token used")
    void testVerifyPasswordChangeSuccess() {
        String rawToken = tokenSecurityService.createPasswordChangeToken(testStudent, passwordEncoder.encode("BrandNewPass@999"));
        assertNotNull(rawToken);

        // Fetch stored entity
        ArgumentCaptor<PasswordChangeToken> captor = ArgumentCaptor.forClass(PasswordChangeToken.class);
        verify(passwordChangeTokenRepo).save(captor.capture());
        PasswordChangeToken tokenEntity = captor.getValue();

        when(passwordChangeTokenRepo.findByTokenHash(any())).thenReturn(Optional.of(tokenEntity));
        when(studentRepo.save(any(Student.class))).thenAnswer(i -> i.getArgument(0));

        ResponseEntity<?> verifyResp = profileController.verifyPasswordChange(Map.of("token", rawToken));
        assertEquals(HttpStatus.OK, verifyResp.getStatusCode());

        Map<?, ?> body = (Map<?, ?>) verifyResp.getBody();
        assertEquals("SUCCESS", body.get("status"));
        assertEquals("Password Changed Successfully ✓", body.get("message"));

        assertTrue(tokenEntity.isUsed());
        assertTrue(passwordEncoder.matches("BrandNewPass@999", testStudent.getPassword()));
    }

    @Test
    @DisplayName("Verify Password Change Token: Reusing token returns ALREADY_USED")
    void testVerifyPasswordChangeAlreadyUsed() {
        PasswordChangeToken tokenEntity = new PasswordChangeToken();
        tokenEntity.setStudent(testStudent);
        tokenEntity.setNewPasswordHash(passwordEncoder.encode("Pass@12345"));
        tokenEntity.setExpiryDate(Instant.now().plus(10, ChronoUnit.MINUTES));
        tokenEntity.setUsedAt(Instant.now());

        when(passwordChangeTokenRepo.findByTokenHash(any())).thenReturn(Optional.of(tokenEntity));

        ResponseEntity<?> verifyResp = profileController.verifyPasswordChange(Map.of("token", "some-raw-token"));
        assertEquals(HttpStatus.BAD_REQUEST, verifyResp.getStatusCode());

        Map<?, ?> body = (Map<?, ?>) verifyResp.getBody();
        assertEquals("ALREADY_USED", body.get("status"));
    }

    @Test
    @DisplayName("Verify Password Change Token: Expired token returns EXPIRED")
    void testVerifyPasswordChangeExpired() {
        PasswordChangeToken tokenEntity = new PasswordChangeToken();
        tokenEntity.setStudent(testStudent);
        tokenEntity.setNewPasswordHash(passwordEncoder.encode("Pass@12345"));
        tokenEntity.setExpiryDate(Instant.now().minus(5, ChronoUnit.MINUTES));
        tokenEntity.setUsedAt(null);

        when(passwordChangeTokenRepo.findByTokenHash(any())).thenReturn(Optional.of(tokenEntity));

        ResponseEntity<?> verifyResp = profileController.verifyPasswordChange(Map.of("token", "some-raw-token"));
        assertEquals(HttpStatus.BAD_REQUEST, verifyResp.getStatusCode());

        Map<?, ?> body = (Map<?, ?>) verifyResp.getBody();
        assertEquals("EXPIRED", body.get("status"));
    }

    @Test
    @DisplayName("Verify Password Change Token: Invalid token returns INVALID")
    void testVerifyPasswordChangeInvalid() {
        when(passwordChangeTokenRepo.findByTokenHash(any())).thenReturn(Optional.empty());

        ResponseEntity<?> verifyResp = profileController.verifyPasswordChange(Map.of("token", "nonexistent-token"));
        assertEquals(HttpStatus.BAD_REQUEST, verifyResp.getStatusCode());

        Map<?, ?> body = (Map<?, ?>) verifyResp.getBody();
        assertEquals("INVALID", body.get("status"));
    }
}
