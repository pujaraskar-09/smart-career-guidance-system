package com.smartcareer.backend.service.impl;

import java.util.Properties;

import jakarta.annotation.PostConstruct;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import com.smartcareer.backend.service.EmailService;

@Service
public class SmtpEmailService implements EmailService {

    private static final Logger logger = LoggerFactory.getLogger(SmtpEmailService.class);

    @Value("${spring.mail.host:smtp.gmail.com}")
    private String mailHost;

    @Value("${spring.mail.port:587}")
    private int mailPort;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    @Value("${app.mail.from:noreply@smartcareer.org}")
    private String mailFrom;

    private JavaMailSender mailSender;

    private boolean isPlaceholder(String val) {
        if (val == null || val.isBlank()) return true;
        String lower = val.trim().toLowerCase();
        return lower.contains("your-email")
                || lower.contains("your-app-password")
                || lower.contains("your-16-char")
                || lower.contains("example.com")
                || lower.contains("placeholder")
                || lower.contains("i will set this")
                || lower.contains("<i will set this locally>")
                || lower.contains("paste_your")
                || lower.contains("${")
                || lower.equals("xxx")
                || lower.equals("change-me");
    }

    @PostConstruct
    public void logConfigurationStatus() {
        boolean hostPresent = mailHost != null && !mailHost.trim().isBlank() && !isPlaceholder(mailHost);
        boolean userPresent = mailUsername != null && !mailUsername.trim().isBlank() && !isPlaceholder(mailUsername);
        boolean passPresent = mailPassword != null && !mailPassword.trim().isBlank() && !isPlaceholder(mailPassword);
        logger.info("Email provider configuration: Host: {} ({}), Username: {} ({}), Password: {}, From: {}",
                hostPresent ? "present" : "missing", mailHost,
                userPresent ? "present" : "missing", mailUsername,
                passPresent ? "present" : "missing",
                (mailFrom != null && !mailFrom.isBlank()) ? "present" : "missing");
    }

    @Override
    public boolean isConfigured() {
        return mailHost != null && !mailHost.trim().isBlank()
                && mailUsername != null && !mailUsername.trim().isBlank()
                && mailPassword != null && !mailPassword.trim().isBlank()
                && !isPlaceholder(mailHost)
                && !isPlaceholder(mailUsername)
                && !isPlaceholder(mailPassword);
    }

    private synchronized JavaMailSender getOrCreateMailSender() {
        if (mailSender != null) {
            return mailSender;
        }

        JavaMailSenderImpl sender = new JavaMailSenderImpl();
        sender.setHost(mailHost.trim());
        sender.setPort(mailPort > 0 ? mailPort : 587);
        sender.setUsername(mailUsername.trim());
        String cleanPassword = mailPassword.trim().replace(" ", "");
        sender.setPassword(cleanPassword);

        Properties props = sender.getJavaMailProperties();
        props.put("mail.transport.protocol", "smtp");
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.connectiontimeout", "5000");
        props.put("mail.smtp.timeout", "5000");
        props.put("mail.smtp.writetimeout", "5000");

        if (mailPort == 465) {
            props.put("mail.smtp.ssl.enable", "true");
            props.put("mail.smtp.socketFactory.port", "465");
            props.put("mail.smtp.socketFactory.class", "javax.net.ssl.SSLSocketFactory");
        } else {
            props.put("mail.smtp.starttls.enable", "true");
            props.put("mail.smtp.starttls.required", "true");
            props.put("mail.smtp.ssl.protocols", "TLSv1.2 TLSv1.3");
        }

        this.mailSender = sender;
        return this.mailSender;
    }

    @Override
    public void sendHtmlEmail(String toEmail, String subject, String htmlContent) {
        if (!isConfigured()) {
            logger.warn("Email delivery requested but email provider credentials are not configured.");
            throw new IllegalStateException("Email provider configuration required: please configure MAIL_HOST, MAIL_PORT, MAIL_USERNAME, and MAIL_PASSWORD in backend/application-local.properties.");
        }

        try {
            JavaMailSender sender = getOrCreateMailSender();
            MimeMessage mimeMessage = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, false, "UTF-8");

            helper.setFrom(mailFrom != null && !mailFrom.isBlank() ? mailFrom : "pujaraskar2005@gmail.com");
            helper.setTo(toEmail.trim().toLowerCase());
            helper.setSubject(subject);
            helper.setText(htmlContent, true);

            sender.send(mimeMessage);
            logger.info("HTML email successfully sent to recipient domain.");
        } catch (MessagingException e) {
            logger.error("MIME email creation or SMTP delivery failed: {}", e.getMessage());
            throw new RuntimeException("Email delivery failed: " + e.getMessage(), e);
        } catch (Exception e) {
            logger.error("Failed to deliver email via SMTP provider: {}", e.getMessage());
            throw new RuntimeException("Email delivery failed: " + e.getMessage(), e);
        }
    }

    private String buildEmailTemplate(String title, String contentHtml, String actionText, String actionUrl, String footerNote) {
        String actionButtonHtml = "";
        if (actionText != null && actionUrl != null) {
            actionButtonHtml = "<div style=\"margin: 28px 0; text-align: center;\">"
                    + "<a href=\"" + actionUrl + "\" style=\"display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #3f72af 0%, #112d4e 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600; letter-spacing: 0.5px; box-shadow: 0 4px 12px rgba(63, 114, 175, 0.35);\">"
                    + actionText
                    + "</a>"
                    + "<p style=\"margin-top: 14px; font-size: 13px; color: #718096; word-break: break-all;\">If the button does not work, copy and paste this link in your browser:<br/><a href=\"" + actionUrl + "\" style=\"color: #3f72af; text-decoration: underline;\">" + actionUrl + "</a></p>"
                    + "</div>";
        }

        return "<!DOCTYPE html>"
                + "<html>"
                + "<head>"
                + "<meta charset=\"UTF-8\">"
                + "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">"
                + "<title>" + title + "</title>"
                + "</head>"
                + "<body style=\"margin: 0; padding: 0; background-color: #f4f7f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #2d3748;\">"
                + "<table border=\"0\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" style=\"background-color: #f4f7f6; padding: 30px 15px;\">"
                + "<tr><td align=\"center\">"
                + "<table border=\"0\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" style=\"max-width: 580px; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.06); overflow: hidden; border: 1px solid #e2e8f0;\">"
                + "<tr><td style=\"background: linear-gradient(135deg, #112d4e 0%, #3f72af 100%); padding: 30px; text-align: center;\">"
                + "<h1 style=\"margin: 0; color: #ffffff; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;\">Smart Career Guidance</h1>"
                + "<p style=\"margin: 6px 0 0 0; color: #dbe2ef; font-size: 14px;\">Your Path to Professional Success</p>"
                + "</td></tr>"
                + "<tr><td style=\"padding: 35px 30px; line-height: 1.6; font-size: 15px;\">"
                + contentHtml
                + actionButtonHtml
                + (footerNote != null ? "<div style=\"margin-top: 25px; padding-top: 20px; border-top: 1px solid #edf2f7; font-size: 13px; color: #718096;\">" + footerNote + "</div>" : "")
                + "</td></tr>"
                + "<tr><td style=\"background-color: #f8fafc; padding: 20px 30px; text-align: center; font-size: 12px; color: #a0aec0; border-top: 1px solid #edf2f7;\">"
                + "© " + java.time.Year.now().getValue() + " Smart Career Guidance System. All rights reserved."
                + "</td></tr>"
                + "</table>"
                + "</td></tr>"
                + "</table>"
                + "</body>"
                + "</html>";
    }

    @Override
    public void sendVerificationEmail(String toEmail, String studentName, String verificationUrl) {
        String greeting = (studentName != null && !studentName.isBlank()) ? "Hello " + studentName + "," : "Hello,";
        String content = "<h2 style=\"margin-top: 0; color: #112d4e; font-size: 20px; font-weight: 600;\">Verify Your Email Address</h2>"
                + "<p>" + greeting + "</p>"
                + "<p>Thank you for creating an account with <strong>Smart Career Guidance System</strong>. To activate your account and access all career guidance features, please verify your email address by clicking the button below:</p>";

        String footerNote = "<strong>Security Note:</strong> This verification link is valid for <strong>24 hours</strong>. If you did not create an account, you can safely ignore this email.";
        String html = buildEmailTemplate("Verify Your Email - Smart Career Guidance", content, "Verify Email Address", verificationUrl, footerNote);

        sendHtmlEmail(toEmail, "Verify Your Email - Smart Career Guidance System", html);
    }

    @Override
    public void sendPasswordResetEmail(String toEmail, String studentName, String resetUrl) {
        String greeting = (studentName != null && !studentName.isBlank()) ? "Hello " + studentName + "," : "Hello,";
        String content = "<h2 style=\"margin-top: 0; color: #112d4e; font-size: 20px; font-weight: 600;\">Reset Your Password</h2>"
                + "<p>" + greeting + "</p>"
                + "<p>We received a request to reset the password for your <strong>Smart Career Guidance System</strong> account. Click the button below to set a new password:</p>";

        String footerNote = "<strong>Security Note:</strong> This password reset link is valid for <strong>30 minutes</strong> and can only be used once. If you did not request a password reset, you can safely ignore this email and your password will remain unchanged.";
        String html = buildEmailTemplate("Reset Your Password - Smart Career Guidance", content, "Reset Password", resetUrl, footerNote);

        sendHtmlEmail(toEmail, "Reset Your Password - Smart Career Guidance System", html);
    }

    @Override
    public void sendWelcomeEmail(String toEmail, String studentName) {
        String greeting = (studentName != null && !studentName.isBlank()) ? "Hello " + studentName + "," : "Hello,";
        String content = "<h2 style=\"margin-top: 0; color: #112d4e; font-size: 20px; font-weight: 600;\">Welcome to Smart Career Guidance!</h2>"
                + "<p>" + greeting + "</p>"
                + "<p>Your email address has been successfully verified! Your account is now fully active.</p>"
                + "<p>Here are a few things you can do right now:</p>"
                + "<ul style=\"padding-left: 20px;\">"
                + "<li><strong>Explore In-Demand Careers:</strong> Discover career paths suited to your interests and skills.</li>"
                + "<li><strong>Take Skills Assessments:</strong> Identify your strengths and areas for growth.</li>"
                + "<li><strong>Receive AI Career Guidance:</strong> Get personalized recommendations from our career advisors.</li>"
                + "</ul>"
                + "<p>We are excited to accompany you on your journey toward career success!</p>";

        String footerNote = "You are receiving this email because you verified your account on Smart Career Guidance System.";
        String html = buildEmailTemplate("Welcome to Smart Career Guidance", content, null, null, footerNote);

        try {
            sendHtmlEmail(toEmail, "Welcome to Smart Career Guidance System!", html);
        } catch (Exception e) {
            logger.warn("Failed to send welcome email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Override
    public boolean sendOtpEmail(String toEmail, String otp, String purpose) {
        boolean isRegistration = purpose != null && (
                purpose.equalsIgnoreCase("REGISTRATION") ||
                purpose.equalsIgnoreCase("ACCOUNT_VERIFICATION") ||
                purpose.equalsIgnoreCase("VERIFY_ACCOUNT")
        );

        String subject = isRegistration 
                ? "Your CareerGuide email verification code" 
                : "Your CareerGuide password reset code";
        String greeting = "Hello,";
        String title = isRegistration ? "Email Verification Code" : "Password Reset Code";
        String actionDesc = isRegistration 
                ? "Thank you for joining CareerGuide. Please use the verification code below to verify your email address and activate your account:" 
                : "We received a request to reset your CareerGuide password. Your verification code is:";

        String content = "<h2 style=\"margin-top: 0; color: #112d4e; font-size: 20px; font-weight: 600;\">" + title + "</h2>"
                + "<p>" + greeting + "</p>"
                + "<p>" + actionDesc + "</p>"
                + "<div style=\"margin: 25px 0; text-align: center;\">"
                + "<span style=\"display: inline-block; padding: 12px 28px; background-color: #f1f5f9; border: 2px dashed #db2777; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #0f172a; border-radius: 8px;\">"
                + otp
                + "</span>"
                + "</div>"
                + "<p style=\"color: #475569; font-size: 14px; text-align: center;\">This code expires in <strong>10 minutes</strong> and can only be used once.</p>";

        String footerNote = isRegistration
                ? "<strong>Security Notice:</strong> If you did not create a CareerGuide account, you can safely ignore this email.<br/>Never share your verification code with anyone."
                : "<strong>Security Notice:</strong> If you did not request a password reset, please ignore this email and contact support if necessary.<br/>Never share your verification code or password.";

        String html = buildEmailTemplate(subject, content, null, null, footerNote);

        sendHtmlEmail(toEmail, subject, html);
        return true;
    }

    @Override
    public void sendTestEmail(String toEmail) {
        String content = "<h2 style=\"margin-top: 0; color: #112d4e; font-size: 20px; font-weight: 600;\">SMTP Test Successful!</h2>"
                + "<p>Hello,</p>"
                + "<p>This is a test email sent from the <strong>Smart Career Guidance System</strong> backend.</p>"
                + "<p>If you are seeing this message, your SMTP credentials and mail server configurations are working properly!</p>"
                + "<div style=\"margin: 20px 0; padding: 15px; background-color: #f0fdf4; border-left: 4px solid #22c55e; color: #166534; font-size: 14px; border-radius: 4px;\">"
                + "<strong>Status:</strong> Active & Connected<br/>"
                + "<strong>Host:</strong> " + mailHost + "<br/>"
                + "<strong>Port:</strong> " + mailPort + "<br/>"
                + "<strong>From:</strong> " + mailFrom + "<br/>"
                + "<strong>Timestamp:</strong> " + java.time.Instant.now() + ""
                + "</div>";

        String footerNote = "This is an automated test message triggered from the diagnostic test endpoint.";
        String html = buildEmailTemplate("SMTP Test - Smart Career Guidance", content, null, null, footerNote);

        sendHtmlEmail(toEmail, "SMTP Configuration Test - Smart Career Guidance System", html);
    }

    @Override
    public void sendPasswordChangeVerificationEmail(String toEmail, String studentName, String verificationUrl) {
        String greeting = (studentName != null && !studentName.isBlank()) ? "Hello " + studentName + "," : "Hello,";
        String content = "<h2 style=\"margin-top: 0; color: #112d4e; font-size: 20px; font-weight: 600;\">Confirm Password Change</h2>"
                + "<p>" + greeting + "</p>"
                + "<p>A request was made to change the password for your CareerGuide account.</p>"
                + "<p style=\"color: #475569; font-size: 14px;\">This verification link will expire in <strong>15 minutes</strong> and can only be used once.</p>";

        String footerNote = "<strong>Security Notice:</strong><br/>"
                + "If you requested this change, no further action is required.<br/>"
                + "If you did NOT request this password change, do not use the link and contact support immediately.<br/>"
                + "Never share your password or verification link with anyone.<br/><br/>"
                + "<strong>CareerGuide</strong><br/>Smart Career Guidance System";

        String html = buildEmailTemplate("Confirm your CareerGuide password change", content, "Confirm Password Change", verificationUrl, footerNote);

        sendHtmlEmail(toEmail, "Confirm your CareerGuide password change", html);
    }

    @Override
    public void sendPasswordChangeSuccessEmail(String toEmail, String studentName) {
        String greeting = (studentName != null && !studentName.isBlank()) ? "Hello " + studentName + "," : "Hello,";
        String formattedTime = java.time.ZonedDateTime.now(java.time.ZoneId.systemDefault())
                .format(java.time.format.DateTimeFormatter.ofPattern("EEEE, MMMM d, yyyy 'at' hh:mm:ss a z"));

        String content = "<h2 style=\"margin-top: 0; color: #112d4e; font-size: 20px; font-weight: 600;\">Password Changed Successfully</h2>"
                + "<p>" + greeting + "</p>"
                + "<p>Your CareerGuide account password was successfully changed.</p>"
                + "<div style=\"margin: 18px 0; padding: 14px 18px; background-color: #f8fafc; border-left: 4px solid #3b82f6; border-radius: 6px;\">"
                + "<strong style=\"color: #334155;\">Time:</strong><br/>"
                + "<span style=\"color: #0f172a; font-family: monospace; font-size: 14px;\">" + formattedTime + "</span>"
                + "</div>"
                + "<p style=\"color: #475569; font-size: 14px;\">If you made this change, no further action is required.</p>"
                + "<div style=\"margin: 18px 0; padding: 14px 18px; background-color: #fef2f2; border-left: 4px solid #ef4444; border-radius: 6px; color: #991b1b; font-size: 13px;\">"
                + "<strong>If you did NOT make this change:</strong><br/>"
                + "Please contact CareerGuide support immediately and secure your account."
                + "</div>"
                + "<p style=\"font-size: 13px; color: #64748b;\">Never share your password with anyone.<br/><br/><strong>CareerGuide</strong><br/>Smart Career Guidance System</p>";

        String html = buildEmailTemplate("Your CareerGuide password was changed", content, null, null, null);

        try {
            sendHtmlEmail(toEmail, "Your CareerGuide password was changed", html);
        } catch (Exception e) {
            logger.warn("Failed to dispatch password change success notification to {}: {}", toEmail, e.getMessage());
        }
    }

    @Override
    public void sendPasswordResetSuccessEmail(String toEmail, String studentName) {
        String greeting = (studentName != null && !studentName.isBlank()) ? "Hello " + studentName + "," : "Hello,";
        String formattedTime = java.time.ZonedDateTime.now(java.time.ZoneId.systemDefault())
                .format(java.time.format.DateTimeFormatter.ofPattern("EEEE, MMMM d, yyyy 'at' hh:mm:ss a z"));

        String content = "<h2 style=\"margin-top: 0; color: #112d4e; font-size: 20px; font-weight: 600;\">Password Reset Successfully</h2>"
                + "<p>" + greeting + "</p>"
                + "<p>Your CareerGuide account password was successfully reset.</p>"
                + "<div style=\"margin: 18px 0; padding: 14px 18px; background-color: #f8fafc; border-left: 4px solid #3b82f6; border-radius: 6px;\">"
                + "<strong style=\"color: #334155;\">Time:</strong><br/>"
                + "<span style=\"color: #0f172a; font-family: monospace; font-size: 14px;\">" + formattedTime + "</span>"
                + "</div>"
                + "<p style=\"color: #475569; font-size: 14px;\">If you made this change, no further action is required.</p>"
                + "<div style=\"margin: 18px 0; padding: 14px 18px; background-color: #fef2f2; border-left: 4px solid #ef4444; border-radius: 6px; color: #991b1b; font-size: 13px;\">"
                + "<strong>If you did NOT make this change:</strong><br/>"
                + "Please contact CareerGuide support immediately."
                + "</div>"
                + "<p style=\"font-size: 13px; color: #64748b;\">Never share your password with anyone.<br/><br/><strong>CareerGuide</strong><br/>Smart Career Guidance System</p>";

        String html = buildEmailTemplate("Your CareerGuide password was reset", content, null, null, null);

        try {
            sendHtmlEmail(toEmail, "Your CareerGuide password was reset", html);
        } catch (Exception e) {
            logger.warn("Failed to dispatch password reset success notification to {}: {}", toEmail, e.getMessage());
        }
    }
}
