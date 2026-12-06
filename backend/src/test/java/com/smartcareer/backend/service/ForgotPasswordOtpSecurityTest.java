package com.smartcareer.backend.service;

import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import org.mockito.Mockito;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import com.smartcareer.backend.entity.OtpVerification;
import com.smartcareer.backend.repository.OtpVerificationRepository;
import com.smartcareer.backend.security.JwtService;
import com.smartcareer.backend.service.impl.SmtpEmailService;
import com.smartcareer.backend.service.impl.TwilioSmsService;

class ForgotPasswordOtpSecurityTest {

    private RateLimiterService rateLimiterService;
    private JwtService jwtService;
    private PasswordEncoder passwordEncoder;
    private OtpVerificationRepository otpRepository;
    private EmailService emailService;
    private SmsService smsService;
    private OtpService otpService;

    @BeforeEach
    void setUp() {
        rateLimiterService = new RateLimiterService();
        jwtService = new JwtService();
        passwordEncoder = new BCryptPasswordEncoder();
        otpRepository = mock(OtpVerificationRepository.class);
        emailService = mock(EmailService.class);
        smsService = mock(SmsService.class);

        otpService = new OtpService(otpRepository, passwordEncoder, emailService, smsService);
        ReflectionTestUtils.setField(otpService, "expiryMinutes", 5);
        ReflectionTestUtils.setField(otpService, "resendCooldownSeconds", 60);
        ReflectionTestUtils.setField(otpService, "maxAttempts", 5);
    }

    // =========================================================================
    // 1. RATE LIMITER TESTS
    // =========================================================================

    @Test
    void testRateLimiterAllowsUpToLimitAndBlocksExcess() {
        String testIp = "192.168.1.100";
        for (int i = 0; i < 5; i++) {
            assertTrue(rateLimiterService.tryAcquire(testIp, 5, Duration.ofMinutes(1)),
                    "Request " + (i + 1) + " should be allowed");
        }
        assertFalse(rateLimiterService.tryAcquire(testIp, 5, Duration.ofMinutes(1)),
                "6th request within window must be blocked");
    }

    // =========================================================================
    // 2. JWT PASSWORD RESET TOKEN TESTS (SINGLE-USE SECURITY)
    // =========================================================================

    @Test
    void testPasswordResetTokenCannotBeReusedAfterInvalidation() {
        String identifier = "puja@example.com";
        String token = jwtService.generatePasswordResetToken(1L, identifier);
        assertNotNull(token);

        // Valid immediately after generation
        assertTrue(jwtService.validatePasswordResetToken(token, identifier));

        // Invalid if identifier doesn't match
        assertFalse(jwtService.validatePasswordResetToken(token, "other@example.com"));

        // Invalidate token (consumed during password reset)
        jwtService.invalidatePasswordResetToken(token);

        // Reusing the token must fail
        assertFalse(jwtService.validatePasswordResetToken(token, identifier),
                "Consumed reset token must be invalidated and rejected on second attempt");
    }

    // =========================================================================
    // 3. PROVIDER CONFIGURATION CHECKS (NO FAKE SUCCESS)
    // =========================================================================

    @Test
    void testUnconfiguredEmailProviderRejectsDelivery() {
        SmtpEmailService smtpService = new SmtpEmailService();
        ReflectionTestUtils.setField(smtpService, "mailHost", "");
        ReflectionTestUtils.setField(smtpService, "mailUsername", "");
        ReflectionTestUtils.setField(smtpService, "mailPassword", "");

        assertFalse(smtpService.isConfigured());
        IllegalStateException ex = assertThrows(IllegalStateException.class, () ->
                smtpService.sendOtpEmail("test@example.com", "123456", "PASSWORD_RESET"));
        assertTrue(ex.getMessage().contains("Email provider configuration required"));
    }

    @Test
    void testUnconfiguredTwilioSmsProviderRejectsDelivery() {
        TwilioSmsService twilioService = new TwilioSmsService();
        ReflectionTestUtils.setField(twilioService, "accountSid", "");
        ReflectionTestUtils.setField(twilioService, "authToken", "");
        ReflectionTestUtils.setField(twilioService, "fromNumber", "");

        assertFalse(twilioService.isConfigured());
        IllegalStateException ex = assertThrows(IllegalStateException.class, () ->
                twilioService.sendOtpSms("7271234576", "123456", "PASSWORD_RESET"));
        assertTrue(ex.getMessage().contains("SMS provider configuration required"));
    }

    // =========================================================================
    // 4. OTP SERVICE GENERATION & VERIFICATION TESTS
    // =========================================================================

    @Test
    void testGenerateOtpStoresBcryptHashAndDispatches() {
        when(otpRepository.countRecentRequestsByDestination(anyString(), any())).thenReturn(0L);
        when(otpRepository.findTopByDestinationAndPurposeInOrderByCreatedAtDesc(anyString(), any()))
                .thenReturn(Optional.empty());
        when(otpRepository.save(any(OtpVerification.class))).thenAnswer(invocation -> invocation.getArgument(0));

        OtpVerification record = otpService.generateAndSendOtp("PASSWORD_RESET", "user@example.com", "EMAIL");

        assertNotNull(record);
        assertNotNull(record.getOtpHash());
        // Verify plaintext OTP is NOT stored in the hash field
        assertTrue(record.getOtpHash().startsWith("$2a$") || record.getOtpHash().startsWith("$2b$"));
        assertFalse(record.isVerified());
        verify(emailService).sendOtpEmail(eq("user@example.com"), anyString(), eq("PASSWORD_RESET"));
    }

    @Test
    void testOtpVerificationFailsOnWrongCodeAndTracksAttempts() {
        String rawOtp = "654321";
        String hash = passwordEncoder.encode(rawOtp);

        OtpVerification record = new OtpVerification();
        record.setDestination("user@example.com");
        record.setPurpose("PASSWORD_RESET");
        record.setOtpHash(hash);
        record.setCreatedAt(Instant.now());
        record.setExpiryTime(Instant.now().plus(5, ChronoUnit.MINUTES));
        record.setAttemptCount(0);
        record.setVerified(false);

        when(otpRepository.findTopByDestinationAndPurposeInOrderByCreatedAtDesc(eq("user@example.com"), any()))
                .thenReturn(Optional.of(record));
        when(otpRepository.save(any(OtpVerification.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Attempt 1: wrong OTP
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                otpService.verifyOtp("PASSWORD_RESET", "user@example.com", "000000"));
        assertTrue(ex.getMessage().contains("Incorrect verification code"));
        assertTrue(record.getAttemptCount() == 1);

        // Attempt with correct OTP succeeds
        boolean success = otpService.verifyOtp("PASSWORD_RESET", "user@example.com", rawOtp);
        assertTrue(success);
        assertTrue(record.isVerified());
        assertNotNull(record.getUsedAt());
    }

    @Test
    void testOtpInvalidationAfterMaxAttempts() {
        String rawOtp = "123456";
        String hash = passwordEncoder.encode(rawOtp);

        OtpVerification record = new OtpVerification();
        record.setDestination("user@example.com");
        record.setPurpose("PASSWORD_RESET");
        record.setOtpHash(hash);
        record.setCreatedAt(Instant.now());
        record.setExpiryTime(Instant.now().plus(5, ChronoUnit.MINUTES));
        record.setAttemptCount(4); // 4 attempts already made
        record.setVerified(false);

        when(otpRepository.findTopByDestinationAndPurposeInOrderByCreatedAtDesc(eq("user@example.com"), any()))
                .thenReturn(Optional.of(record));
        when(otpRepository.save(any(OtpVerification.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // 5th attempt with wrong OTP should invalidate code
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                otpService.verifyOtp("PASSWORD_RESET", "user@example.com", "999999"));
        assertTrue(ex.getMessage().contains("Too many incorrect attempts"));
        assertTrue(record.getAttemptCount() == 5);
        assertTrue(!record.getExpiryTime().isAfter(Instant.now()));
    }

    @Test
    void testCannotReuseVerifiedOtp() {
        String rawOtp = "123456";
        String hash = passwordEncoder.encode(rawOtp);

        OtpVerification record = new OtpVerification();
        record.setDestination("user@example.com");
        record.setPurpose("PASSWORD_RESET");
        record.setOtpHash(hash);
        record.setCreatedAt(Instant.now());
        record.setExpiryTime(Instant.now().plus(5, ChronoUnit.MINUTES));
        record.setAttemptCount(0);
        record.setVerified(true); // already verified
        record.setUsedAt(Instant.now().minus(1, ChronoUnit.MINUTES));

        when(otpRepository.findTopByDestinationAndPurposeInOrderByCreatedAtDesc(eq("user@example.com"), any()))
                .thenReturn(Optional.of(record));

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                otpService.verifyOtp("PASSWORD_RESET", "user@example.com", rawOtp));
        assertTrue(ex.getMessage().contains("already been used"));
    }
}
