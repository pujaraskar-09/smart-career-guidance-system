package com.smartcareer.backend.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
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
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.smartcareer.backend.entity.EmailVerificationToken;
import com.smartcareer.backend.entity.PasswordChangeToken;
import com.smartcareer.backend.entity.PasswordResetToken;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.EmailVerificationTokenRepository;
import com.smartcareer.backend.repository.PasswordChangeTokenRepository;
import com.smartcareer.backend.repository.PasswordResetTokenRepository;
import com.smartcareer.backend.repository.StudentRepository;

class TokenSecurityServiceTest {

    private EmailVerificationTokenRepository emailTokenRepo;
    private PasswordResetTokenRepository resetTokenRepo;
    private PasswordChangeTokenRepository changeTokenRepo;
    private StudentRepository studentRepo;
    private TokenSecurityService tokenService;

    @BeforeEach
    void setUp() {
        emailTokenRepo = mock(EmailVerificationTokenRepository.class);
        resetTokenRepo = mock(PasswordResetTokenRepository.class);
        changeTokenRepo = mock(PasswordChangeTokenRepository.class);
        studentRepo = mock(StudentRepository.class);
        tokenService = new TokenSecurityService(emailTokenRepo, resetTokenRepo, changeTokenRepo, studentRepo);
    }

    @Test
    @DisplayName("Generated token is URL-safe, non-empty, and unique")
    void testGenerateSecureToken() {
        String token1 = tokenService.generateSecureToken();
        String token2 = tokenService.generateSecureToken();

        assertNotNull(token1);
        assertNotNull(token2);
        assertFalse(token1.isBlank());
        assertFalse(token2.isBlank());
        assertFalse(token1.equals(token2), "Subsequent tokens must be distinct");
        assertTrue(token1.length() >= 40, "Token length should be at least 40 chars");
        assertFalse(token1.contains("/"), "URL-safe Base64 must not contain '/'");
        assertFalse(token1.contains("+"), "URL-safe Base64 must not contain '+'");
        assertFalse(token1.contains("="), "Unpadded Base64 must not contain '='");
    }

    @Test
    @DisplayName("hashToken produces deterministic 64-char SHA-256 hex string")
    void testHashToken() {
        String raw = "test-token-12345";
        String hash1 = tokenService.hashToken(raw);
        String hash2 = tokenService.hashToken(raw);

        assertNotNull(hash1);
        assertEquals(64, hash1.length(), "SHA-256 hex string must be 64 characters");
        assertEquals(hash1, hash2, "Hashing same token must be deterministic");
        assertFalse(hash1.equals(raw), "Hash must not equal raw token");
    }

    @Test
    @DisplayName("Email verification token creation and validation succeed")
    void testCreateAndVerifyEmailToken() {
        Student student = new Student();
        student.setId(10L);
        student.setName("Alice");
        student.setEmail("alice@example.com");
        student.setEmailVerified(false);

        when(emailTokenRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(studentRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        String rawToken = tokenService.createEmailVerificationToken(student);
        assertNotNull(rawToken);
        verify(emailTokenRepo).deleteAllByStudent(student);
        verify(emailTokenRepo).save(any());

        String hash = tokenService.hashToken(rawToken);
        EmailVerificationToken savedToken = new EmailVerificationToken(student, hash, Instant.now().plus(24, ChronoUnit.HOURS));
        when(emailTokenRepo.findByTokenHash(hash)).thenReturn(Optional.of(savedToken));

        Student verifiedStudent = tokenService.verifyEmailToken(rawToken);
        assertNotNull(verifiedStudent);
        assertTrue(verifiedStudent.getEmailVerified());
        assertNotNull(savedToken.getUsedAt());
        assertTrue(savedToken.isUsed());
    }

    @Test
    @DisplayName("Expired verification token throws IllegalStateException")
    void testExpiredEmailVerificationToken() {
        Student student = new Student();
        student.setId(10L);
        student.setEmail("alice@example.com");

        String rawToken = "expired-token-xyz";
        String hash = tokenService.hashToken(rawToken);

        EmailVerificationToken expiredToken = new EmailVerificationToken(student, hash, Instant.now().minus(1, ChronoUnit.HOURS));
        when(emailTokenRepo.findByTokenHash(hash)).thenReturn(Optional.of(expiredToken));

        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> {
            tokenService.verifyEmailToken(rawToken);
        });
        assertTrue(ex.getMessage().contains("expired"));
    }

    @Test
    @DisplayName("Already used verification token throws IllegalStateException")
    void testUsedEmailVerificationToken() {
        Student student = new Student();
        student.setId(10L);
        student.setEmail("alice@example.com");

        String rawToken = "already-used-token-xyz";
        String hash = tokenService.hashToken(rawToken);

        EmailVerificationToken usedToken = new EmailVerificationToken(student, hash, Instant.now().plus(24, ChronoUnit.HOURS));
        usedToken.setUsedAt(Instant.now().minus(5, ChronoUnit.MINUTES));
        when(emailTokenRepo.findByTokenHash(hash)).thenReturn(Optional.of(usedToken));

        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> {
            tokenService.verifyEmailToken(rawToken);
        });
        assertTrue(ex.getMessage().contains("already been used"));
    }

    @Test
    @DisplayName("Password reset token consumption succeeds and invalidates for subsequent calls")
    void testPasswordResetTokenConsumption() {
        Student student = new Student();
        student.setId(20L);
        student.setName("Bob");
        student.setEmail("bob@example.com");

        when(resetTokenRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        String rawToken = tokenService.createPasswordResetToken(student);
        assertNotNull(rawToken);
        verify(resetTokenRepo).deleteAllByStudent(student);

        String hash = tokenService.hashToken(rawToken);
        PasswordResetToken resetToken = new PasswordResetToken(student, hash, Instant.now().plus(30, ChronoUnit.MINUTES));
        when(resetTokenRepo.findByTokenHash(hash)).thenReturn(Optional.of(resetToken));

        Student resultStudent = tokenService.consumePasswordResetToken(rawToken);
        assertEquals("bob@example.com", resultStudent.getEmail());
        assertTrue(resetToken.isUsed());

        // Subsequent consumption must fail
        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> {
            tokenService.consumePasswordResetToken(rawToken);
        });
        assertTrue(ex.getMessage().contains("already been used"));
    }

    @Test
    @DisplayName("Password change token creation and consumption succeed")
    void testPasswordChangeTokenSuccess() {
        Student student = new Student();
        student.setId(30L);
        student.setName("Charlie");
        student.setEmail("charlie@example.com");
        student.setPassword("$2a$10$oldPasswordHash");

        when(changeTokenRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(studentRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        String newPasswordHash = "$2a$10$newSuperSecurePasswordHash";
        String rawToken = tokenService.createPasswordChangeToken(student, newPasswordHash);

        assertNotNull(rawToken);
        verify(changeTokenRepo).deleteAllByStudent(student);
        verify(changeTokenRepo).save(any());

        String hash = tokenService.hashToken(rawToken);
        PasswordChangeToken changeToken = new PasswordChangeToken(
                student, hash, newPasswordHash, Instant.now().plus(15, ChronoUnit.MINUTES));
        when(changeTokenRepo.findByTokenHash(hash)).thenReturn(Optional.of(changeToken));

        Student result = tokenService.consumePasswordChangeToken(rawToken);
        assertNotNull(result);
        assertEquals(newPasswordHash, result.getPassword());
        assertTrue(changeToken.isUsed());
        assertNotNull(changeToken.getUsedAt());
        verify(studentRepo).save(student);

        // Subsequent consumption must fail with "Password Change Link Already Used"
        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> {
            tokenService.consumePasswordChangeToken(rawToken);
        });
        assertEquals("Password Change Link Already Used", ex.getMessage());
    }

    @Test
    @DisplayName("Expired password change token throws 'Password Change Link Expired'")
    void testExpiredPasswordChangeToken() {
        Student student = new Student();
        student.setId(30L);
        student.setEmail("charlie@example.com");

        String rawToken = "expired-pwd-change-token";
        String hash = tokenService.hashToken(rawToken);

        PasswordChangeToken expiredToken = new PasswordChangeToken(
                student, hash, "$2a$10$hash", Instant.now().minus(5, ChronoUnit.MINUTES));
        when(changeTokenRepo.findByTokenHash(hash)).thenReturn(Optional.of(expiredToken));

        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> {
            tokenService.consumePasswordChangeToken(rawToken);
        });
        assertEquals("Password Change Link Expired", ex.getMessage());
    }

    @Test
    @DisplayName("Invalid or non-existent password change token throws 'Invalid Password Change Link'")
    void testInvalidPasswordChangeToken() {
        when(changeTokenRepo.findByTokenHash(any())).thenReturn(Optional.empty());

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> {
            tokenService.consumePasswordChangeToken("non-existent-token");
        });
        assertEquals("Invalid Password Change Link", ex.getMessage());
    }
}
