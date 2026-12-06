package com.smartcareer.backend.service;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartcareer.backend.dto.account.SecurityOverviewResponse;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.security.JwtService;
import com.smartcareer.backend.util.PhoneUtils;

@Service
public class AccountSecurityService {

    private static final String EMAIL_REGEX = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";

    private final StudentRepository studentRepository;
    private final OtpService otpService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AccountSecurityService(StudentRepository studentRepository,
                                  OtpService otpService,
                                  PasswordEncoder passwordEncoder,
                                  JwtService jwtService) {
        this.studentRepository = studentRepository;
        this.otpService = otpService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public SecurityOverviewResponse getSecurityOverview(Student student) {
        String email = student.getEmail();
        String phone = student.getPhone();
        boolean hasPassword = student.getPassword() != null && !student.getPassword().isBlank();
        boolean accountSecured = (email != null && !email.isBlank()) && hasPassword;
        String status = accountSecured ? "✓ Account secured" : "Action recommended";

        return new SecurityOverviewResponse(email, phone, accountSecured, hasPassword, status);
    }

    // ==========================================
    // EMAIL CHANGE
    // ==========================================

    @Transactional
    public Map<String, Object> requestEmailChange(Student student, String rawNewEmail) {
        if (rawNewEmail == null || rawNewEmail.trim().isBlank()) {
            throw new IllegalArgumentException("New email address is required.");
        }

        String newEmail = rawNewEmail.trim().toLowerCase();

        if (!newEmail.matches(EMAIL_REGEX)) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }

        if (newEmail.equalsIgnoreCase(student.getEmail())) {
            throw new IllegalArgumentException("New email address must be different from your current email.");
        }

        Optional<Student> existing = studentRepository.findByEmail(newEmail);
        if (existing.isPresent() && !existing.get().getId().equals(student.getId())) {
            throw new IllegalArgumentException("This email address is already registered.");
        }

        otpService.generateAndSendOtp(student, "CHANGE_EMAIL", newEmail, "EMAIL");

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Verification code sent to your new email.");
        response.put("destination", newEmail);
        response.put("purpose", "CHANGE_EMAIL");
        return response;
    }

    @Transactional
    public Map<String, Object> verifyEmailChange(Student student, String rawNewEmail, String otp) {
        if (rawNewEmail == null || rawNewEmail.trim().isBlank()) {
            throw new IllegalArgumentException("New email address is required.");
        }

        String newEmail = rawNewEmail.trim().toLowerCase();

        if (!newEmail.matches(EMAIL_REGEX)) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }

        Optional<Student> existing = studentRepository.findByEmail(newEmail);
        if (existing.isPresent() && !existing.get().getId().equals(student.getId())) {
            throw new IllegalArgumentException("This email address is already registered.");
        }

        // Verify OTP (throws exception if invalid, expired, or brute force exceeded)
        otpService.verifyOtp(student, "CHANGE_EMAIL", newEmail, otp);

        // Update database
        student.setEmail(newEmail);
        Student updated = studentRepository.save(student);

        // Generate fresh JWT token containing the new email as identifier
        String newToken = jwtService.generateToken(updated.getId(), newEmail, updated.getRole().name());

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Email verified and updated successfully.");
        response.put("email", newEmail);
        response.put("token", newToken);
        return response;
    }

    // ==========================================
    // PHONE CHANGE
    // ==========================================

    @Transactional
    public Map<String, Object> requestPhoneChange(Student student, String rawNewPhone) {
        if (rawNewPhone == null || rawNewPhone.trim().isBlank()) {
            throw new IllegalArgumentException("New phone number is required.");
        }

        return updatePhoneDirect(student, rawNewPhone);
    }

    @Transactional
    public Map<String, Object> updatePhoneDirect(Student student, String rawNewPhone) {
        if (rawNewPhone == null || rawNewPhone.trim().isBlank()) {
            throw new IllegalArgumentException("Phone number is required.");
        }

        String normalizedPhone = PhoneUtils.normalizePhone(rawNewPhone);
        String raw10 = PhoneUtils.extract10Digits(rawNewPhone);
        if (normalizedPhone == null || raw10 == null || raw10.length() < 10) {
            throw new IllegalArgumentException("Please enter a valid 10-digit mobile number.");
        }

        if (student.getPhone() != null && normalizedPhone.equals(student.getPhone())) {
            throw new IllegalArgumentException("New phone number must be different from your current phone number.");
        }

        Optional<Student> existing = studentRepository.findByPhoneAnyFormat(normalizedPhone, raw10);
        if (existing.isPresent() && !existing.get().getId().equals(student.getId())) {
            throw new IllegalArgumentException("This phone number is already associated with another account.");
        }

        student.setPhone(normalizedPhone);
        student.setPhoneVerified(true);
        Student updated = studentRepository.save(student);

        String identifier = updated.getEmail() != null && !updated.getEmail().isBlank()
                ? updated.getEmail()
                : updated.getPhone();

        String newToken = jwtService.generateToken(updated.getId(), identifier, updated.getRole().name());

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Phone number updated successfully.");
        response.put("phone", normalizedPhone);
        response.put("token", newToken);
        return response;
    }

    @Transactional
    public Map<String, Object> verifyPhoneChange(Student student, String rawNewPhone, String otp) {
        return updatePhoneDirect(student, rawNewPhone);
    }

    // ==========================================
    // RESEND OTP
    // ==========================================

    @Transactional
    public Map<String, Object> resendOtp(Student student, String purpose, String destination) {
        if (purpose == null || purpose.trim().isBlank()) {
            throw new IllegalArgumentException("Purpose is required.");
        }
        if (destination == null || destination.trim().isBlank()) {
            throw new IllegalArgumentException("Destination is required.");
        }

        String cleanPurpose = purpose.trim().toUpperCase();
        String channel;
        if ("CHANGE_EMAIL".equals(cleanPurpose)) {
            channel = "EMAIL";
        } else if ("CHANGE_PHONE".equals(cleanPurpose)) {
            channel = "SMS";
        } else {
            throw new IllegalArgumentException("Unsupported verification purpose: " + purpose);
        }

        otpService.generateAndSendOtp(student, cleanPurpose, destination.trim(), channel);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Fresh verification code sent successfully.");
        response.put("destination", destination.trim());
        response.put("purpose", cleanPurpose);
        return response;
    }

    // ==========================================
    // PASSWORD CHANGE (SECURITY OTP-VERIFIED FLOW)
    // ==========================================

    @Transactional
    public Map<String, Object> requestPasswordChangeOtp(Student student, String currentPassword, String channel) {
        if (currentPassword == null || currentPassword.isBlank()) {
            throw new IllegalArgumentException("Current password is required.");
        }
        if (!passwordEncoder.matches(currentPassword, student.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect.");
        }

        String chosenChannel = (channel != null && !channel.isBlank()) ? channel.trim().toUpperCase() : null;
        String destination;
        if ("SMS".equalsIgnoreCase(chosenChannel)) {
            destination = student.getPhone();
            if (destination == null || destination.isBlank()) {
                throw new IllegalArgumentException("No verified phone number linked to your account.");
            }
        } else {
            chosenChannel = "EMAIL";
            destination = student.getEmail();
            if (destination == null || destination.isBlank()) {
                if (student.getPhone() != null && !student.getPhone().isBlank()) {
                    chosenChannel = "SMS";
                    destination = student.getPhone();
                } else {
                    throw new IllegalArgumentException("No verified email address linked to your account.");
                }
            }
        }

        otpService.generateAndSendOtp(student, "PASSWORD_CHANGE", destination, chosenChannel);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Security verification code sent to " + otpService.maskDestination(destination));
        response.put("channel", chosenChannel);
        response.put("destination", otpService.maskDestination(destination));
        response.put("cooldownSeconds", 60);
        response.put("expiresInSeconds", 300);
        return response;
    }

    @Transactional
    public Map<String, Object> verifyPasswordChangeOtpAndAuthorize(Student student, String otp) {
        if (otp == null || otp.trim().isBlank()) {
            throw new IllegalArgumentException("Verification code is required.");
        }

        String destination = student.getEmail() != null && !student.getEmail().isBlank()
                ? student.getEmail()
                : student.getPhone();

        // Verify OTP for this student with purpose PASSWORD_CHANGE
        otpService.verifyOtp(student, "PASSWORD_CHANGE", destination, otp.trim());

        // Issue single-use password change authorization token
        String changeAuthToken = jwtService.generatePasswordChangeAuthToken(student.getId(), student.getEmail());

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Security code verified successfully.");
        response.put("changeAuthToken", changeAuthToken);
        return response;
    }

    @Transactional
    public Map<String, Object> changePasswordWithAuthToken(Student student, String changeAuthToken, String newPassword, String confirmPassword) {
        if (changeAuthToken == null || changeAuthToken.isBlank()) {
            throw new IllegalArgumentException("Security authorization token is missing or expired.");
        }
        if (!jwtService.validatePasswordChangeAuthToken(changeAuthToken, student.getId())) {
            throw new IllegalArgumentException("Your password change authorization has expired or is invalid. Please request a new security code.");
        }

        if (newPassword == null || newPassword.isBlank()) {
            throw new IllegalArgumentException("New password is required.");
        }
        if (confirmPassword == null || confirmPassword.isBlank()) {
            throw new IllegalArgumentException("Password confirmation is required.");
        }
        if (newPassword.length() < 8) {
            throw new IllegalArgumentException("New password must be at least 8 characters long.");
        }
        if (!newPassword.equals(confirmPassword)) {
            throw new IllegalArgumentException("New password and confirmation do not match.");
        }
        if (passwordEncoder.matches(newPassword, student.getPassword())) {
            throw new IllegalArgumentException("New password cannot be the same as your current password.");
        }

        // Invalidate the authorization token immediately (single-use)
        jwtService.invalidatePasswordChangeAuthToken(changeAuthToken);

        // Update password with BCrypt
        student.setPassword(passwordEncoder.encode(newPassword));
        studentRepository.save(student);

        // Invalidate all pending PASSWORD_CHANGE OTPs for this student
        if (student.getEmail() != null) {
            otpService.invalidateAllForDestinationAndPurpose(student.getEmail(), "PASSWORD_CHANGE");
        }
        if (student.getPhone() != null) {
            otpService.invalidateAllForDestinationAndPurpose(student.getPhone(), "PASSWORD_CHANGE");
        }

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Password changed successfully. Please log in again with your new password.");
        response.put("requireRelogin", true);
        return response;
    }

    @Transactional
    public Map<String, Object> changePassword(Student student, String currentPassword, String newPassword, String confirmPassword) {
        if (currentPassword == null || currentPassword.isBlank()) {
            throw new IllegalArgumentException("Current password is required.");
        }
        if (newPassword == null || newPassword.isBlank()) {
            throw new IllegalArgumentException("New password is required.");
        }
        if (confirmPassword == null || confirmPassword.isBlank()) {
            throw new IllegalArgumentException("Password confirmation is required.");
        }

        // Verify current password with BCrypt
        if (!passwordEncoder.matches(currentPassword, student.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect.");
        }

        // Enforce minimum 8 characters
        if (newPassword.length() < 8) {
            throw new IllegalArgumentException("New password must be at least 8 characters long.");
        }

        // Check match
        if (!newPassword.equals(confirmPassword)) {
            throw new IllegalArgumentException("New password and confirmation do not match.");
        }

        // Prevent reusing identical password
        if (passwordEncoder.matches(newPassword, student.getPassword())) {
            throw new IllegalArgumentException("New password cannot be the same as your current password.");
        }

        // Hash and save only the new hash
        student.setPassword(passwordEncoder.encode(newPassword));
        studentRepository.save(student);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Password changed successfully. Please log in again with your new password.");
        response.put("requireRelogin", true);
        return response;
    }
}
