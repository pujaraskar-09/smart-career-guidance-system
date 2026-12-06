package com.smartcareer.backend.service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartcareer.backend.entity.OtpVerification;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.exception.CooldownActiveException;
import com.smartcareer.backend.repository.OtpVerificationRepository;

@Service
public class OtpService {

    private static final Logger logger = LoggerFactory.getLogger(OtpService.class);
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final OtpVerificationRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final SmsService smsService;

    @Value("${app.otp.expiry-minutes:5}")
    private int expiryMinutes;

    @Value("${app.otp.resend-cooldown-seconds:60}")
    private int resendCooldownSeconds;

    @Value("${app.otp.max-attempts:5}")
    private int maxAttempts;

    public OtpService(OtpVerificationRepository otpRepository,
                      PasswordEncoder passwordEncoder,
                      EmailService emailService,
                      SmsService smsService) {
        this.otpRepository = otpRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.smsService = smsService;
    }

    public String maskDestination(String dest) {
        if (dest == null) return "****";
        if (dest.contains("@")) {
            int at = dest.indexOf('@');
            if (at <= 2) return "***" + dest.substring(at);
            return dest.substring(0, 2) + "***" + dest.substring(at);
        }
        String digits = dest.replaceAll("[\\s\\-()]", "");
        if (digits.length() <= 4) return "****";
        if (digits.length() <= 6) return digits.substring(0, 2) + "****";
        return digits.substring(0, 3) + " ***** " + digits.substring(digits.length() - 2);
    }

    public String canonicalPurpose(String purpose) {
        if (purpose == null || purpose.isBlank()) {
            return "ACCOUNT_VERIFICATION";
        }
        String p = purpose.trim().toUpperCase();
        if ("REGISTRATION".equals(p) || "ACCOUNT_VERIFICATION".equals(p) || "VERIFY_ACCOUNT".equals(p)) {
            return "ACCOUNT_VERIFICATION";
        }
        if ("FORGOT_PASSWORD".equals(p) || "PASSWORD_RESET".equals(p) || "RESET_PASSWORD".equals(p)) {
            return "PASSWORD_RESET";
        }
        if ("CHANGE_PASSWORD".equals(p) || "PASSWORD_CHANGE".equals(p)) {
            return "PASSWORD_CHANGE";
        }
        return p;
    }

    public List<String> resolvePurposes(String purpose) {
        String canonical = canonicalPurpose(purpose);
        if ("ACCOUNT_VERIFICATION".equals(canonical)) {
            return List.of("ACCOUNT_VERIFICATION", "REGISTRATION", "VERIFY_ACCOUNT");
        }
        if ("PASSWORD_RESET".equals(canonical)) {
            return List.of("PASSWORD_RESET", "FORGOT_PASSWORD", "RESET_PASSWORD");
        }
        if ("PASSWORD_CHANGE".equals(canonical)) {
            return List.of("PASSWORD_CHANGE", "CHANGE_PASSWORD");
        }
        return List.of(canonical);
    }

    public String normalizeDestination(String destination) {
        if (destination == null) return "";
        String trimmed = destination.trim();
        if (trimmed.contains("@")) {
            return trimmed.toLowerCase();
        }
        String cleaned = trimmed.replaceAll("[\\s\\-().]", "");
        if (cleaned.startsWith("+")) {
            return cleaned;
        }
        if (cleaned.length() == 11 && cleaned.startsWith("0") && cleaned.substring(1).matches("^[6-9]\\d{9}$")) {
            return "+91" + cleaned.substring(1);
        }
        if (cleaned.length() == 10 && cleaned.matches("^[6-9]\\d{9}$")) {
            return "+91" + cleaned;
        }
        if (cleaned.matches("^\\d{7,15}$")) {
            return "+" + cleaned;
        }
        return cleaned;
    }

    public List<String> resolveDestinations(String destination) {
        String norm = normalizeDestination(destination);
        String raw = destination != null ? destination.trim().toLowerCase() : "";
        if (norm.equalsIgnoreCase(raw) || raw.isBlank()) {
            return List.of(norm);
        }
        return List.of(norm, raw);
    }

    /**
     * Generates, hashes, stores, and delivers a cryptographically secure 6-digit OTP for an authenticated user.
     */
    @Transactional
    public OtpVerification generateAndSendOtp(Student student, String purpose, String destination, String channel) {
        if (student == null) {
            throw new IllegalArgumentException("User context is required.");
        }
        if (destination == null || destination.trim().isBlank()) {
            throw new IllegalArgumentException("Destination is required.");
        }

        String canonical = canonicalPurpose(purpose);
        List<String> purposes = resolvePurposes(purpose);
        String normDest = normalizeDestination(destination);

        // 1. Rate limiting: max 15 requests in the last hour
        long recentCount = otpRepository.countRecentRequestsByStudent(student, Instant.now().minus(1, ChronoUnit.HOURS));
        if (recentCount >= 15) {
            throw new IllegalStateException("Too many verification requests. Please try again later.");
        }

        // 2. Cooldown check against the latest OTP for this student and purposes
        for (String p : purposes) {
            var latestOpt = otpRepository.findTopByStudentAndPurposeOrderByCreatedAtDesc(student, p);
            if (latestOpt.isPresent()) {
                OtpVerification latest = latestOpt.get();
                if (latest.getResendCooldownUntil() != null && Instant.now().isBefore(latest.getResendCooldownUntil())) {
                    long remaining = Duration.between(Instant.now(), latest.getResendCooldownUntil()).getSeconds() + 1;
                    throw new CooldownActiveException(remaining, "Please wait " + remaining + " seconds before requesting a new code.");
                }
            }
        }

        // 3. Invalidate prior unverified OTPs for this student and purpose
        for (String p : purposes) {
            List<OtpVerification> pending = otpRepository.findByStudentAndPurposeAndVerifiedFalse(student, p);
            for (OtpVerification rec : pending) {
                rec.setExpiryTime(Instant.now());
                otpRepository.save(rec);
            }
        }

        // 4. Generate 6-digit secure random OTP (100000 to 999999)
        int randomCode = 100000 + SECURE_RANDOM.nextInt(900000);
        String plainOtp = String.valueOf(randomCode);

        // 5. BCrypt hash the OTP (plaintext is never stored)
        String hash = passwordEncoder.encode(plainOtp);

        Instant now = Instant.now();
        Instant expiry = now.plus(expiryMinutes, ChronoUnit.MINUTES);
        Instant cooldown = now.plus(resendCooldownSeconds, ChronoUnit.SECONDS);

        OtpVerification record = new OtpVerification();
        record.setStudent(student);
        record.setPurpose(canonical);
        record.setDestination(normDest);
        record.setChannel(channel);
        record.setRole(student.getRole() != null ? student.getRole().name() : "STUDENT");
        record.setOtpHash(hash);
        record.setCreatedAt(now);
        record.setExpiryTime(expiry);
        record.setResendCooldownUntil(cooldown);
        record.setAttemptCount(0);
        record.setVerified(false);

        OtpVerification saved = otpRepository.save(record);

        // 6. Deliver OTP via configured channel
        if ("EMAIL".equalsIgnoreCase(channel)) {
            emailService.sendOtpEmail(normDest, plainOtp, canonical);
        } else if ("SMS".equalsIgnoreCase(channel)) {
            smsService.sendOtpSms(normDest, plainOtp, canonical);
        } else {
            throw new IllegalArgumentException("Unsupported channel: " + channel);
        }

        logger.info("Generated and dispatched OTP verification id: {} for purpose: {} to destination: {}",
                saved.getId(), canonical, maskDestination(normDest));
        return saved;
    }

    /**
     * Verifies the submitted OTP for an authenticated student against stored hash and enforces limits.
     */
    @Transactional
    public boolean verifyOtp(Student student, String purpose, String destination, String submittedOtp) {
        if (student == null) {
            throw new IllegalArgumentException("User context is required.");
        }
        if (submittedOtp == null || submittedOtp.trim().length() != 6) {
            throw new IllegalArgumentException("Please enter a valid 6-digit verification code.");
        }

        String cleanOtp = submittedOtp.trim();
        List<String> purposes = resolvePurposes(purpose);
        List<String> destCandidates = resolveDestinations(destination);

        OtpVerification record = null;
        for (String p : purposes) {
            for (String d : destCandidates) {
                var opt = otpRepository.findTopByStudentAndPurposeAndDestinationOrderByCreatedAtDesc(student, p, d);
                if (opt.isPresent()) {
                    record = opt.get();
                    break;
                }
            }
            if (record != null) break;
        }

        if (record == null) {
            // Fallback: check by student and purpose
            for (String p : purposes) {
                var opt = otpRepository.findTopByStudentAndPurposeOrderByCreatedAtDesc(student, p);
                if (opt.isPresent()) {
                    record = opt.get();
                    break;
                }
            }
        }

        if (record == null) {
            throw new IllegalArgumentException("No verification code found. Please request a new code.");
        }

        if (record.isVerified()) {
            throw new IllegalArgumentException("This verification code has already been used. Please request a new code.");
        }

        if (Instant.now().isAfter(record.getExpiryTime())) {
            throw new IllegalArgumentException("This verification code has expired. Please request a new code.");
        }

        if (record.getAttemptCount() >= maxAttempts) {
            record.setExpiryTime(Instant.now());
            otpRepository.save(record);
            throw new IllegalArgumentException("Too many incorrect attempts. Please request a new verification code.");
        }

        // Compare using BCrypt
        if (!passwordEncoder.matches(cleanOtp, record.getOtpHash())) {
            int newAttemptCount = record.getAttemptCount() + 1;
            record.setAttemptCount(newAttemptCount);
            if (newAttemptCount >= maxAttempts) {
                record.setExpiryTime(Instant.now());
            }
            otpRepository.save(record);

            if (newAttemptCount >= maxAttempts) {
                throw new IllegalArgumentException("Too many incorrect attempts. Please request a new verification code.");
            } else {
                throw new IllegalArgumentException("Incorrect verification code. Please try again.");
            }
        }

        // Success: Mark as verified and record timestamp
        record.setVerified(true);
        record.setUsedAt(Instant.now());
        otpRepository.save(record);

        logger.info("OTP verification successful for record id: {}, purpose: {}", record.getId(), record.getPurpose());
        return true;
    }

    /**
     * Generates, hashes, stores, and delivers an OTP tied to destination (for Registration and Password Reset).
     */
    @Transactional
    public OtpVerification generateAndSendOtp(String purpose, String destination, String channel) {
        if (destination == null || destination.trim().isBlank()) {
            throw new IllegalArgumentException("Destination is required.");
        }

        String canonical = canonicalPurpose(purpose);
        List<String> purposes = resolvePurposes(purpose);
        String normDest = normalizeDestination(destination);
        List<String> destCandidates = resolveDestinations(destination);

        // 1. Rate limiting: max 15 requests in the last hour from this destination
        long recentCount = otpRepository.countRecentRequestsByDestination(normDest, Instant.now().minus(1, ChronoUnit.HOURS));
        if (recentCount >= 15) {
            throw new IllegalStateException("Too many verification requests for this destination. Please try again later.");
        }

        // 2. Cooldown check against latest OTP for this destination and purpose
        var latestOpt = otpRepository.findTopByDestinationInAndPurposeInOrderByCreatedAtDesc(destCandidates, purposes);
        if (latestOpt.isEmpty()) {
            latestOpt = otpRepository.findTopByDestinationAndPurposeInOrderByCreatedAtDesc(normDest, purposes);
        }
        if (latestOpt.isEmpty()) {
            latestOpt = otpRepository.findTopByDestinationAndPurposeInOrderByCreatedAtDesc(destination, purposes);
        }
        if (latestOpt.isPresent()) {
            OtpVerification latest = latestOpt.get();
            if (latest.getResendCooldownUntil() != null && Instant.now().isBefore(latest.getResendCooldownUntil())) {
                long remaining = Duration.between(Instant.now(), latest.getResendCooldownUntil()).getSeconds() + 1;
                throw new CooldownActiveException(remaining, "Please wait " + remaining + " seconds before requesting a new code.");
            }
        }

        // 3. Invalidate prior unverified OTPs for this purpose and destination
        List<OtpVerification> pending = otpRepository.findByDestinationInAndPurposeInAndVerifiedFalse(destCandidates, purposes);
        for (OtpVerification p : pending) {
            p.setExpiryTime(Instant.now());
            otpRepository.save(p);
        }

        // 4. Generate 6-digit secure random OTP (100000 to 999999)
        int randomCode = 100000 + SECURE_RANDOM.nextInt(900000);
        String plainOtp = String.valueOf(randomCode);

        // 5. BCrypt hash the OTP (plaintext is never stored)
        String hash = passwordEncoder.encode(plainOtp);

        Instant now = Instant.now();
        Instant expiry = now.plus(expiryMinutes, ChronoUnit.MINUTES);
        Instant cooldown = now.plus(resendCooldownSeconds, ChronoUnit.SECONDS);

        OtpVerification record = new OtpVerification();
        record.setStudent(null);
        record.setPurpose(canonical);
        record.setDestination(normDest);
        record.setChannel(channel);
        record.setRole("STUDENT");
        record.setOtpHash(hash);
        record.setCreatedAt(now);
        record.setExpiryTime(expiry);
        record.setResendCooldownUntil(cooldown);
        record.setAttemptCount(0);
        record.setVerified(false);

        OtpVerification saved = otpRepository.save(record);
        if (saved == null) {
            saved = record;
        }

        // 6. Deliver OTP via configured channel
        if ("EMAIL".equalsIgnoreCase(channel)) {
            emailService.sendOtpEmail(normDest, plainOtp, canonical);
        } else if ("SMS".equalsIgnoreCase(channel)) {
            smsService.sendOtpSms(normDest, plainOtp, canonical);
        } else {
            throw new IllegalArgumentException("Unsupported channel: " + channel);
        }

        logger.info("Generated and dispatched destination OTP verification id: {} for purpose: {} to destination: {}",
                saved.getId(), canonical, maskDestination(normDest));
        return saved;
    }

    /**
     * Verifies the destination-based OTP.
     */
    @Transactional
    public boolean verifyOtp(String purpose, String destination, String submittedOtp) {
        if (destination == null || destination.trim().isBlank()) {
            throw new IllegalArgumentException("Destination is required.");
        }
        if (submittedOtp == null || submittedOtp.trim().length() != 6) {
            throw new IllegalArgumentException("Please enter a valid 6-digit verification code.");
        }

        String cleanOtp = submittedOtp.trim();
        List<String> purposes = resolvePurposes(purpose);
        List<String> destCandidates = resolveDestinations(destination);

        var recordOpt = otpRepository.findTopByDestinationInAndPurposeInOrderByCreatedAtDesc(destCandidates, purposes);
        if (recordOpt.isEmpty()) {
            recordOpt = otpRepository.findTopByDestinationAndPurposeInOrderByCreatedAtDesc(normalizeDestination(destination), purposes);
        }
        if (recordOpt.isEmpty()) {
            recordOpt = otpRepository.findTopByDestinationAndPurposeInOrderByCreatedAtDesc(destination, purposes);
        }
        if (recordOpt.isEmpty()) {
            throw new IllegalArgumentException("No verification code found for this destination. Please request a new code.");
        }

        OtpVerification record = recordOpt.get();

        if (record.isVerified()) {
            throw new IllegalArgumentException("This verification code has already been used. Please request a new code.");
        }

        if (Instant.now().isAfter(record.getExpiryTime())) {
            throw new IllegalArgumentException("This verification code has expired. Please request a new code.");
        }

        if (record.getAttemptCount() >= maxAttempts) {
            record.setExpiryTime(Instant.now());
            otpRepository.save(record);
            throw new IllegalArgumentException("Too many incorrect attempts. Please request a new verification code.");
        }

        // Compare using BCrypt
        if (!passwordEncoder.matches(cleanOtp, record.getOtpHash())) {
            int newAttemptCount = record.getAttemptCount() + 1;
            record.setAttemptCount(newAttemptCount);
            if (newAttemptCount >= maxAttempts) {
                record.setExpiryTime(Instant.now());
            }
            otpRepository.save(record);

            if (newAttemptCount >= maxAttempts) {
                throw new IllegalArgumentException("Too many incorrect attempts. Please request a new verification code.");
            } else {
                throw new IllegalArgumentException("Incorrect verification code. Please try again.");
            }
        }

        // Success: Mark as verified and record timestamp
        record.setVerified(true);
        record.setUsedAt(Instant.now());
        otpRepository.save(record);

        logger.info("Destination OTP verification successful for record id: {}, purpose: {}", record.getId(), record.getPurpose());
        return true;
    }

    /**
     * Invalidates all OTPs (pending or used) for this destination and purpose after operation completion.
     */
    @Transactional
    public void invalidateAllForDestinationAndPurpose(String destination, String purpose) {
        if (destination == null || destination.isBlank()) return;
        List<String> purposes = resolvePurposes(purpose);
        List<String> destCandidates = resolveDestinations(destination);
        List<OtpVerification> list = otpRepository.findByDestinationInAndPurposeIn(destCandidates, purposes);
        for (OtpVerification otp : list) {
            otp.setExpiryTime(Instant.now());
            otpRepository.save(otp);
        }
    }
}
