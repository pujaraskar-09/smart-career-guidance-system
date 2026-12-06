package com.smartcareer.backend.service;

public interface EmailService {

    /**
     * Checks if real external email delivery credentials are configured.
     */
    boolean isConfigured();

    /**
     * Sends an HTML email with UTF-8 encoding.
     */
    void sendHtmlEmail(String toEmail, String subject, String htmlContent);

    /**
     * Sends email verification link to student.
     */
    void sendVerificationEmail(String toEmail, String studentName, String verificationUrl);

    /**
     * Sends password reset link to student.
     */
    void sendPasswordResetEmail(String toEmail, String studentName, String resetUrl);

    /**
     * Sends welcome email upon successful email verification.
     */
    void sendWelcomeEmail(String toEmail, String studentName);

    /**
     * Sends an OTP verification email to the specified recipient.
     */
    boolean sendOtpEmail(String toEmail, String otp, String purpose);

    /**
     * Sends a test email to verify SMTP configuration.
     */
    void sendTestEmail(String toEmail);

    /**
     * Sends a password change verification email containing a 15-minute single-use confirmation link.
     */
    void sendPasswordChangeVerificationEmail(String toEmail, String studentName, String verificationUrl);

    /**
     * Sends a security confirmation email indicating that the account password was changed.
     */
    void sendPasswordChangeSuccessEmail(String toEmail, String studentName);

    /**
     * Sends a security confirmation email indicating that the account password was reset via OTP.
     */
    void sendPasswordResetSuccessEmail(String toEmail, String studentName);
}
