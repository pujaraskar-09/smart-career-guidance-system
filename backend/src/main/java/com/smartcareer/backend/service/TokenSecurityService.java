package com.smartcareer.backend.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartcareer.backend.entity.EmailVerificationToken;
import com.smartcareer.backend.entity.PasswordChangeToken;
import com.smartcareer.backend.entity.PasswordResetToken;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.EmailVerificationTokenRepository;
import com.smartcareer.backend.repository.PasswordChangeTokenRepository;
import com.smartcareer.backend.repository.PasswordResetTokenRepository;
import com.smartcareer.backend.repository.StudentRepository;

@Service
@Transactional
public class TokenSecurityService {

    private static final Logger logger = LoggerFactory.getLogger(TokenSecurityService.class);

    private final SecureRandom secureRandom = new SecureRandom();
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordChangeTokenRepository passwordChangeTokenRepository;
    private final StudentRepository studentRepository;

    @org.springframework.beans.factory.annotation.Autowired
    public TokenSecurityService(EmailVerificationTokenRepository emailVerificationTokenRepository,
                                PasswordResetTokenRepository passwordResetTokenRepository,
                                PasswordChangeTokenRepository passwordChangeTokenRepository,
                                StudentRepository studentRepository) {
        this.emailVerificationTokenRepository = emailVerificationTokenRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.passwordChangeTokenRepository = passwordChangeTokenRepository;
        this.studentRepository = studentRepository;
    }

    public TokenSecurityService(EmailVerificationTokenRepository emailVerificationTokenRepository,
                                PasswordResetTokenRepository passwordResetTokenRepository,
                                StudentRepository studentRepository) {
        this(emailVerificationTokenRepository, passwordResetTokenRepository, null, studentRepository);
    }

    /**
     * Generates 32 cryptographically random bytes encoded as URL-safe Base64 without padding.
     */
    public String generateSecureToken() {
        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
    }

    /**
     * Computes the SHA-256 hex string of the raw token.
     */
    public String hashToken(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            throw new IllegalArgumentException("Token cannot be blank.");
        }
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(rawToken.trim().getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder(64);
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) {
                    hexString.append('0');
                }
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not available", e);
        }
    }

    /**
     * Creates and stores an email verification token with 24 hours validity.
     * Removes previous pending verification tokens for this student.
     */
    public String createEmailVerificationToken(Student student) {
        if (student == null) {
            throw new IllegalArgumentException("Student cannot be null.");
        }

        emailVerificationTokenRepository.deleteAllByStudent(student);

        String rawToken = generateSecureToken();
        String tokenHash = hashToken(rawToken);
        Instant expiryDate = Instant.now().plus(24, ChronoUnit.HOURS);

        EmailVerificationToken token = new EmailVerificationToken(student, tokenHash, expiryDate);
        emailVerificationTokenRepository.save(token);

        logger.info("Created email verification token for student ID: {}", student.getId());
        return rawToken;
    }

    /**
     * Returns remaining cooldown in seconds for resending verification email (60 seconds cooldown).
     * Returns 0 if allowed immediately.
     */
    public long getEmailVerificationCooldownRemaining(Student student) {
        if (student == null) {
            return 0;
        }
        Optional<EmailVerificationToken> latestOpt = emailVerificationTokenRepository.findTopByStudentOrderByCreatedAtDesc(student);
        if (latestOpt.isPresent()) {
            long elapsedSeconds = Duration.between(latestOpt.get().getCreatedAt(), Instant.now()).getSeconds();
            if (elapsedSeconds < 60) {
                return 60 - elapsedSeconds;
            }
        }
        return 0;
    }

    /**
     * Validates and consumes an email verification token.
     * Sets student.emailVerified to true upon successful verification.
     */
    public Student verifyEmailToken(String rawToken) {
        if (rawToken == null || rawToken.trim().isBlank()) {
            throw new IllegalArgumentException("Verification token is required.");
        }

        String tokenHash = hashToken(rawToken.trim());
        EmailVerificationToken token = emailVerificationTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new IllegalArgumentException("Invalid verification token."));

        if (token.isUsed()) {
            throw new IllegalStateException("This verification link has already been used. Please log in.");
        }

        if (token.isExpired()) {
            throw new IllegalStateException("This verification link has expired. Please request a new verification email.");
        }

        token.setUsedAt(Instant.now());
        emailVerificationTokenRepository.save(token);

        Student student = token.getStudent();
        student.setEmailVerified(true);
        studentRepository.save(student);

        logger.info("Successfully verified email for student ID: {}", student.getId());
        return student;
    }

    /**
     * Creates and stores a password reset token with 30 minutes validity.
     * Removes previous pending reset tokens for this student.
     */
    public String createPasswordResetToken(Student student) {
        if (student == null) {
            throw new IllegalArgumentException("Student cannot be null.");
        }

        passwordResetTokenRepository.deleteAllByStudent(student);

        String rawToken = generateSecureToken();
        String tokenHash = hashToken(rawToken);
        Instant expiryDate = Instant.now().plus(30, ChronoUnit.MINUTES);

        PasswordResetToken token = new PasswordResetToken(student, tokenHash, expiryDate);
        passwordResetTokenRepository.save(token);

        logger.info("Created password reset token for student ID: {}", student.getId());
        return rawToken;
    }

    /**
     * Validates a password reset token without marking it as used.
     */
    @Transactional(readOnly = true)
    public Student validatePasswordResetToken(String rawToken) {
        if (rawToken == null || rawToken.trim().isBlank()) {
            throw new IllegalArgumentException("Password reset token is required.");
        }

        String tokenHash = hashToken(rawToken.trim());
        PasswordResetToken token = passwordResetTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired password reset link."));

        if (token.isUsed()) {
            throw new IllegalStateException("This password reset link has already been used. Please request a new one.");
        }

        if (token.isExpired()) {
            throw new IllegalStateException("This password reset link has expired. Please request a new one.");
        }

        return token.getStudent();
    }

    /**
     * Consumes a password reset token and marks it as used.
     */
    public Student consumePasswordResetToken(String rawToken) {
        Student student = validatePasswordResetToken(rawToken);
        String tokenHash = hashToken(rawToken.trim());
        PasswordResetToken token = passwordResetTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new IllegalArgumentException("Invalid password reset token."));

        token.setUsedAt(Instant.now());
        passwordResetTokenRepository.save(token);

        logger.info("Consumed password reset token for student ID: {}", student.getId());
        return student;
    }

    /**
     * Creates and stores a password change verification token valid for strictly 15 minutes.
     * Deletes any previous pending password change tokens for this student.
     * Stores the BCrypt hash of the new password (never plaintext).
     */
    public String createPasswordChangeToken(Student student, String newPasswordHash) {
        if (student == null) {
            throw new IllegalArgumentException("Student cannot be null.");
        }
        if (newPasswordHash == null || newPasswordHash.isBlank()) {
            throw new IllegalArgumentException("Password hash cannot be blank.");
        }

        passwordChangeTokenRepository.deleteAllByStudent(student);

        String rawToken = generateSecureToken();
        String tokenHash = hashToken(rawToken);
        Instant expiryDate = Instant.now().plus(15, ChronoUnit.MINUTES);

        PasswordChangeToken token = new PasswordChangeToken(student, tokenHash, newPasswordHash, expiryDate);
        passwordChangeTokenRepository.save(token);

        logger.info("Created 15-minute password change token for student ID: {}", student.getId());
        return rawToken;
    }

    /**
     * Validates and consumes a password change token in a single atomic transaction.
     * Updates the student's password to the pre-hashed new password and marks the token as used.
     */
    public Student consumePasswordChangeToken(String rawToken) {
        if (rawToken == null || rawToken.trim().isBlank()) {
            throw new IllegalArgumentException("Invalid Password Change Link");
        }

        String tokenHash = hashToken(rawToken.trim());
        PasswordChangeToken token = passwordChangeTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new IllegalArgumentException("Invalid Password Change Link"));

        if (token.isUsed()) {
            throw new IllegalStateException("Password Change Link Already Used");
        }

        if (token.isExpired()) {
            throw new IllegalStateException("Password Change Link Expired");
        }

        // Apply password update
        Student student = token.getStudent();
        student.setPassword(token.getNewPasswordHash());
        studentRepository.save(student);

        // Mark token as consumed
        token.setUsedAt(Instant.now());
        passwordChangeTokenRepository.save(token);

        logger.info("Consumed password change token and updated password for student ID: {}", student.getId());
        return student;
    }
}
