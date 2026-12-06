package com.smartcareer.backend.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.smartcareer.backend.controller.AuthController;
import com.smartcareer.backend.dto.LoginRequest;
import com.smartcareer.backend.dto.RegisterRequest;
import com.smartcareer.backend.entity.EmailVerificationToken;
import com.smartcareer.backend.entity.PasswordResetToken;
import com.smartcareer.backend.entity.Role;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.EmailVerificationTokenRepository;
import com.smartcareer.backend.repository.PasswordResetTokenRepository;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.security.JwtService;

class EmailAuthFlowSecurityTest {

    private StudentRepository studentRepo;
    private EmailVerificationTokenRepository emailTokenRepo;
    private PasswordResetTokenRepository resetTokenRepo;
    private EmailService emailService;
    private SmsService smsService;
    private RateLimiterService rateLimiterService;
    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private TokenSecurityService tokenSecurityService;
    private StudentService studentService;
    private OtpService otpService;
    private AuthController authController;

    @BeforeEach
    void setUp() {
        studentRepo = mock(StudentRepository.class);
        emailTokenRepo = mock(EmailVerificationTokenRepository.class);
        resetTokenRepo = mock(PasswordResetTokenRepository.class);
        emailService = mock(EmailService.class);
        smsService = mock(SmsService.class);
        rateLimiterService = new RateLimiterService();
        passwordEncoder = new BCryptPasswordEncoder();
        jwtService = new JwtService();

        tokenSecurityService = new TokenSecurityService(emailTokenRepo, resetTokenRepo, studentRepo);
        studentService = new StudentService(studentRepo, passwordEncoder);
        otpService = new OtpService(mock(com.smartcareer.backend.repository.OtpVerificationRepository.class), passwordEncoder, emailService, smsService);

        authController = new AuthController(
                studentService,
                jwtService,
                studentRepo,
                passwordEncoder,
                otpService,
                emailService,
                smsService,
                rateLimiterService,
                tokenSecurityService
        );
    }

    @Test
    @DisplayName("Registration requires email provider configuration if registering with email")
    void testRegistrationRequiresEmailProvider() {
        when(emailService.isConfigured()).thenReturn(false);

        RegisterRequest req = new RegisterRequest();
        req.setName("Jane Doe");
        req.setEmail("jane@example.com");
        req.setPassword("SecurePass123!");
        req.setConfirmPassword("SecurePass123!");

        ResponseEntity<?> response = authController.register(req);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        assertTrue(response.getBody().toString().contains("EMAIL_PROVIDER_NOT_CONFIGURED"));
    }

    @Test
    @DisplayName("Registration succeeds and sends verification email when provider is configured")
    void testRegistrationSucceedsWithEmail() {
        when(emailService.isConfigured()).thenReturn(true);
        when(studentRepo.existsByEmail("jane@example.com")).thenReturn(false);

        Student savedStudent = new Student();
        savedStudent.setId(101L);
        savedStudent.setName("Jane Doe");
        savedStudent.setEmail("jane@example.com");
        savedStudent.setPassword(passwordEncoder.encode("SecurePass123!"));
        savedStudent.setRole(Role.STUDENT);
        savedStudent.setEmailVerified(false);

        when(studentRepo.save(any(Student.class))).thenReturn(savedStudent);
        when(emailTokenRepo.save(any(EmailVerificationToken.class))).thenAnswer(inv -> inv.getArgument(0));

        RegisterRequest req = new RegisterRequest();
        req.setName("Jane Doe");
        req.setEmail("jane@example.com");
        req.setPassword("SecurePass123!");
        req.setConfirmPassword("SecurePass123!");

        ResponseEntity<?> response = authController.register(req);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        @SuppressWarnings("unchecked")
        Map<String, Object> body = (Map<String, Object>) response.getBody();
        assertNotNull(body);
        assertEquals(Boolean.TRUE, body.get("requiresVerification"));
        assertEquals("jane@example.com", body.get("email"));

        // Verify verification email was dispatched
        verify(emailService).sendVerificationEmail(eq("jane@example.com"), eq("Jane Doe"), any());
    }

    @Test
    @DisplayName("Unverified account is permitted to login without blocking (email verification is not account activation)")
    void testUnverifiedAccountCanLoginWithoutBlocking() {
        Student unverified = new Student();
        unverified.setId(102L);
        unverified.setEmail("unverified@example.com");
        unverified.setPassword(passwordEncoder.encode("MyPassword123!"));
        unverified.setRole(Role.STUDENT);
        unverified.setEmailVerified(false);

        when(studentRepo.findByEmail("unverified@example.com")).thenReturn(Optional.of(unverified));

        LoginRequest req = new LoginRequest();
        req.setIdentifier("unverified@example.com");
        req.setPassword("MyPassword123!");

        ResponseEntity<?> resp = authController.login(req);
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        assertEquals(Boolean.FALSE, unverified.getEmailVerified());
    }

    @Test
    @DisplayName("Legacy student without explicit emailVerified (null) is allowed to login (no lockout)")
    void testLegacyStudentCanLoginWithoutLockout() {
        Student legacyStudent = new Student();
        legacyStudent.setId(103L);
        legacyStudent.setEmail("legacy@example.com");
        legacyStudent.setPassword(passwordEncoder.encode("LegacyPass123!"));
        legacyStudent.setRole(Role.STUDENT);
        legacyStudent.setEmailVerified(null); // column in DB is null

        when(studentRepo.findByEmail("legacy@example.com")).thenReturn(Optional.of(legacyStudent));

        LoginRequest req = new LoginRequest();
        req.setIdentifier("legacy@example.com");
        req.setPassword("LegacyPass123!");

        ResponseEntity<?> resp = authController.login(req);
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        @SuppressWarnings("unchecked")
        Map<String, Object> body = (Map<String, Object>) resp.getBody();
        assertNotNull(body.get("token"));
    }

    @Test
    @DisplayName("Email verification endpoint verifies student and sends welcome email")
    void testVerifyEmailEndpoint() {
        when(emailService.isConfigured()).thenReturn(true);

        Student student = new Student();
        student.setId(104L);
        student.setName("Charlie");
        student.setEmail("charlie@example.com");
        student.setEmailVerified(false);

        String rawToken = "my-secure-verification-token";
        String tokenHash = tokenSecurityService.hashToken(rawToken);

        EmailVerificationToken tokenRecord = new EmailVerificationToken(student, tokenHash, Instant.now().plus(24, ChronoUnit.HOURS));
        when(emailTokenRepo.findByTokenHash(tokenHash)).thenReturn(Optional.of(tokenRecord));
        when(emailTokenRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(studentRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        ResponseEntity<?> resp = authController.verifyEmail(Map.of("token", rawToken));
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        assertTrue(student.getEmailVerified());
        assertNotNull(tokenRecord.getUsedAt());

        // Verify welcome email dispatched
        verify(emailService).sendWelcomeEmail(eq("charlie@example.com"), eq("Charlie"));
    }

    @Test
    @DisplayName("Password reset endpoint updates password with BCrypt and invalidates token")
    void testPasswordResetEndpoint() {
        Student student = new Student();
        student.setId(105L);
        student.setName("Diana");
        student.setEmail("diana@example.com");
        student.setPassword(passwordEncoder.encode("OldPassword123!"));

        String rawToken = "reset-raw-token-abc";
        String tokenHash = tokenSecurityService.hashToken(rawToken);

        PasswordResetToken tokenRecord = new PasswordResetToken(student, tokenHash, Instant.now().plus(30, ChronoUnit.MINUTES));
        when(resetTokenRepo.findByTokenHash(tokenHash)).thenReturn(Optional.of(tokenRecord));
        when(resetTokenRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(studentRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        ResponseEntity<?> resp = authController.resetPassword(Map.of(
                "token", rawToken,
                "newPassword", "NewSecurePassword456!",
                "confirmPassword", "NewSecurePassword456!"
        ));

        assertEquals(HttpStatus.OK, resp.getStatusCode());
        assertTrue(tokenRecord.isUsed());
        assertTrue(passwordEncoder.matches("NewSecurePassword456!", student.getPassword()));
        assertFalse(passwordEncoder.matches("OldPassword123!", student.getPassword()));
    }
}
