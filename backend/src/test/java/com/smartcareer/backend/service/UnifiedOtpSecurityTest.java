package com.smartcareer.backend.service;

import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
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
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import com.smartcareer.backend.dto.LoginRequest;
import com.smartcareer.backend.entity.OtpVerification;
import com.smartcareer.backend.entity.Role;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.exception.CooldownActiveException;
import com.smartcareer.backend.repository.OtpVerificationRepository;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.security.JwtService;

class UnifiedOtpSecurityTest {

    private RateLimiterService rateLimiterService;
    private JwtService jwtService;
    private PasswordEncoder passwordEncoder;
    private OtpVerificationRepository otpRepository;
    private EmailService emailService;
    private SmsService smsService;
    private OtpService otpService;
    private StudentRepository studentRepository;
    private AccountSecurityService accountSecurityService;
    private StudentService studentService;

    @BeforeEach
    void setUp() {
        rateLimiterService = new RateLimiterService();
        jwtService = new JwtService();
        passwordEncoder = new BCryptPasswordEncoder();
        otpRepository = mock(OtpVerificationRepository.class);
        emailService = mock(EmailService.class);
        smsService = mock(SmsService.class);
        studentRepository = mock(StudentRepository.class);

        otpService = new OtpService(otpRepository, passwordEncoder, emailService, smsService);
        ReflectionTestUtils.setField(otpService, "expiryMinutes", 5);
        ReflectionTestUtils.setField(otpService, "resendCooldownSeconds", 60);
        ReflectionTestUtils.setField(otpService, "maxAttempts", 5);

        accountSecurityService = new AccountSecurityService(studentRepository, otpService, passwordEncoder, jwtService);
        studentService = new StudentService(studentRepository, passwordEncoder);
    }

    // =========================================================================
    // 1. CROSS-PURPOSE ISOLATION
    // =========================================================================

    @Test
    @DisplayName("Cross-Purpose Security: Registration OTP cannot be used for password reset or change")
    void testCrossPurposeIsolation() {
        String email = "student@smartcareer.com";
        String plainOtp = "654321";
        String hashedOtp = passwordEncoder.encode(plainOtp);

        // Record exists only for ACCOUNT_VERIFICATION
        OtpVerification regOtp = new OtpVerification();
        regOtp.setDestination(email);
        regOtp.setPurpose("ACCOUNT_VERIFICATION");
        regOtp.setOtpHash(hashedOtp);
        regOtp.setChannel("EMAIL");
        regOtp.setCreatedAt(Instant.now());
        regOtp.setExpiryTime(Instant.now().plus(5, ChronoUnit.MINUTES));
        regOtp.setAttemptCount(0);
        regOtp.setVerified(false);

        when(otpRepository.findTopByDestinationInAndPurposeInOrderByCreatedAtDesc(any(), any()))
                .thenAnswer(invocation -> {
                    @SuppressWarnings("unchecked")
                    List<String> purposes = (List<String>) invocation.getArgument(1);
                    if (purposes.contains("ACCOUNT_VERIFICATION") || purposes.contains("REGISTRATION")) {
                        return Optional.of(regOtp);
                    }
                    return Optional.empty();
                });

        // 1. Attempting to verify with PASSWORD_RESET must fail (no OTP found for this purpose)
        assertThrows(IllegalArgumentException.class, () -> {
            otpService.verifyOtp("PASSWORD_RESET", email, plainOtp);
        }, "Account verification OTP must never be valid for PASSWORD_RESET");

        // 2. Attempting to verify with PASSWORD_CHANGE must fail
        assertThrows(IllegalArgumentException.class, () -> {
            otpService.verifyOtp("PASSWORD_CHANGE", email, plainOtp);
        }, "Account verification OTP must never be valid for PASSWORD_CHANGE");

        // 3. Verifying with correct purpose ACCOUNT_VERIFICATION must succeed
        boolean verified = otpService.verifyOtp("ACCOUNT_VERIFICATION", email, plainOtp);
        assertTrue(verified, "OTP verification with matching purpose must succeed");
    }

    // =========================================================================
    // 2. 5-ATTEMPT LIMIT & COOLDOWN SECURITY
    // =========================================================================

    @Test
    @DisplayName("Attempt Limit Security: 5 failed attempts invalidate the OTP permanently")
    void testMaxAttemptsInvalidatesOtp() {
        String email = "target@smartcareer.com";
        String correctOtp = "123456";
        String wrongOtp = "999999";
        String hashedOtp = passwordEncoder.encode(correctOtp);

        OtpVerification record = new OtpVerification();
        record.setDestination(email);
        record.setPurpose("PASSWORD_RESET");
        record.setOtpHash(hashedOtp);
        record.setChannel("EMAIL");
        record.setCreatedAt(Instant.now());
        record.setExpiryTime(Instant.now().plus(5, ChronoUnit.MINUTES));
        record.setAttemptCount(4); // 4 attempts already made
        record.setVerified(false);

        when(otpRepository.findTopByDestinationInAndPurposeInOrderByCreatedAtDesc(any(), any()))
                .thenReturn(Optional.of(record));

        // 5th failed attempt
        assertThrows(IllegalArgumentException.class, () -> {
            otpService.verifyOtp("PASSWORD_RESET", email, wrongOtp);
        });

        // The record should now have attemptCount = 5
        assertEquals(5, record.getAttemptCount());
        verify(otpRepository).save(record);
    }

    @Test
    @DisplayName("Cooldown Security: Requesting OTP before cooldown expires throws rate-limit exception")
    void testResendCooldownEnforced() {
        String email = "cooldown@smartcareer.com";
        OtpVerification recentOtp = new OtpVerification();
        recentOtp.setDestination(email);
        recentOtp.setPurpose("PASSWORD_RESET");
        recentOtp.setOtpHash("dummyHash");
        recentOtp.setChannel("EMAIL");
        recentOtp.setCreatedAt(Instant.now().minus(20, ChronoUnit.SECONDS));
        recentOtp.setResendCooldownUntil(Instant.now().plus(40, ChronoUnit.SECONDS)); // Cooldown active for 40s
        recentOtp.setExpiryTime(Instant.now().plus(5, ChronoUnit.MINUTES));

        when(otpRepository.findTopByDestinationAndPurposeInOrderByCreatedAtDesc(eq(email), any()))
                .thenReturn(Optional.of(recentOtp));

        assertThrows(CooldownActiveException.class, () -> {
            otpService.generateAndSendOtp("PASSWORD_RESET", email, "EMAIL");
        }, "Sending OTP within the cooldown window must be rejected");
    }

    // =========================================================================
    // 3. SINGLE-USE TOKENS (PASSWORD RESET & PASSWORD CHANGE)
    // =========================================================================

    @Test
    @DisplayName("Single-Use Security: Password reset token cannot be reused after invalidation")
    void testSingleUsePasswordResetToken() {
        String identifier = "user@smartcareer.com";
        String token = jwtService.generatePasswordResetToken(42L, identifier);
        assertNotNull(token);

        // First validation succeeds
        assertTrue(jwtService.validatePasswordResetToken(token, identifier));

        // Invalid for other user
        assertFalse(jwtService.validatePasswordResetToken(token, "other@smartcareer.com"));

        // Invalidate token
        jwtService.invalidatePasswordResetToken(token);

        // Second validation must fail
        assertFalse(jwtService.validatePasswordResetToken(token, identifier),
                "Reset token must be rejected after single use");
    }

    @Test
    @DisplayName("Single-Use Security: Password change authorization token cannot be reused")
    void testSingleUsePasswordChangeAuthToken() {
        Long studentId = 100L;
        String email = "student@smartcareer.com";
        String authToken = jwtService.generatePasswordChangeAuthToken(studentId, email);
        assertNotNull(authToken);

        // Valid for studentId 100
        assertTrue(jwtService.validatePasswordChangeAuthToken(authToken, studentId));

        // Invalid for studentId 200 (cross-user attack)
        assertFalse(jwtService.validatePasswordChangeAuthToken(authToken, 200L));

        // Invalidate token
        jwtService.invalidatePasswordChangeAuthToken(authToken);

        // Replay attack must fail
        assertFalse(jwtService.validatePasswordChangeAuthToken(authToken, studentId),
                "Password change auth token must be rejected after single use");
    }

    // =========================================================================
    // 4. CHANGE PASSWORD 2-STEP SECURITY
    // =========================================================================

    @Test
    @DisplayName("Change Password Security: Rejects wrong current password before sending OTP")
    void testChangePasswordRejectsWrongCurrentPassword() {
        Student student = new Student();
        student.setId(1L);
        student.setEmail("alice@smartcareer.com");
        student.setPassword(passwordEncoder.encode("RealPassword123"));

        assertThrows(IllegalArgumentException.class, () -> {
            accountSecurityService.requestPasswordChangeOtp(student, "WrongPassword999", "EMAIL");
        }, "OTP request for password change must fail if current password does not match");
    }

    @Test
    @DisplayName("Change Password Security: Change with auth token updates BCrypt password and invalidates token")
    void testChangePasswordWithAuthTokenSuccess() {
        Student student = new Student();
        student.setId(1L);
        student.setEmail("alice@smartcareer.com");
        student.setPassword(passwordEncoder.encode("OldPassword123"));

        String authToken = jwtService.generatePasswordChangeAuthToken(student.getId(), student.getEmail());

        accountSecurityService.changePasswordWithAuthToken(
                student, authToken, "NewPassword999", "NewPassword999"
        );

        // Password in student must be updated to match NewPassword999
        assertTrue(passwordEncoder.matches("NewPassword999", student.getPassword()),
                "Student password must be updated to new BCrypt hash");
        verify(studentRepository).save(student);

        // Reusing the same authToken must now fail
        assertThrows(IllegalArgumentException.class, () -> {
            accountSecurityService.changePasswordWithAuthToken(
                    student, authToken, "AnotherPassword123", "AnotherPassword123"
            );
        }, "Replay attack with consumed authToken must fail");
    }

    // =========================================================================
    // 5. ROLE PARITY: ADMIN LOGIN ENFORCES EMAIL VERIFICATION
    // =========================================================================

    @Test
    @DisplayName("Role Parity: Unverified Admin account cannot log in until email OTP is verified")
    void testUnverifiedAdminCannotLogin() {
        Student admin = new Student();
        admin.setId(5L);
        admin.setName("Admin User");
        admin.setEmail("admin@smartcareer.com");
        admin.setPassword(passwordEncoder.encode("AdminSecret123"));
        admin.setRole(Role.ADMIN);
        admin.setEmailVerified(false); // Not verified yet

        when(studentRepository.findByEmail("admin@smartcareer.com"))
                .thenReturn(Optional.of(admin));

        LoginRequest req = new LoginRequest();
        req.setIdentifier("admin@smartcareer.com");
        req.setPassword("AdminSecret123");

        RuntimeException ex = assertThrows(RuntimeException.class, () -> {
            studentService.loginAdmin(req);
        });

        assertTrue(ex.getMessage().contains("email is not verified"),
                "Unverified admin account must be blocked from logging in: " + ex.getMessage());
    }

    @Test
    @DisplayName("Role Parity: Verified Admin account can log in successfully")
    void testVerifiedAdminCanLogin() {
        Student admin = new Student();
        admin.setId(5L);
        admin.setName("Admin User");
        admin.setEmail("admin@smartcareer.com");
        admin.setPassword(passwordEncoder.encode("AdminSecret123"));
        admin.setRole(Role.ADMIN);
        admin.setEmailVerified(true); // Verified

        when(studentRepository.findByEmail("admin@smartcareer.com"))
                .thenReturn(Optional.of(admin));

        LoginRequest req = new LoginRequest();
        req.setIdentifier("admin@smartcareer.com");
        req.setPassword("AdminSecret123");

        Student loggedIn = studentService.loginAdmin(req);
        assertNotNull(loggedIn, "Login must return admin student entity");
        assertEquals(Role.ADMIN, loggedIn.getRole());
    }

    // =========================================================================
    // 6. RATE LIMITER SLIDING WINDOW SECURITY
    // =========================================================================

    @Test
    @DisplayName("Rate Limiter Security: Blocks brute force requests exceeding window limit")
    void testRateLimitingBruteForceProtection() {
        String clientIp = "10.0.0.5";
        int limit = 5;

        for (int i = 0; i < limit; i++) {
            assertTrue(rateLimiterService.tryAcquire(clientIp, limit, Duration.ofMinutes(1)),
                    "Request " + (i + 1) + " within limit must pass");
        }

        assertFalse(rateLimiterService.tryAcquire(clientIp, limit, Duration.ofMinutes(1)),
                "Request exceeding 5 requests per minute must be throttled");
    }
}
