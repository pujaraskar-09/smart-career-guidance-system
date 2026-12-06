package com.smartcareer.backend.controller;

import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.dto.AdminRegisterRequest;
import com.smartcareer.backend.dto.LoginRequest;
import com.smartcareer.backend.dto.RegisterRequest;
import com.smartcareer.backend.dto.auth.ForgotPasswordRequestDto;
import com.smartcareer.backend.dto.auth.ForgotPasswordResetDto;
import com.smartcareer.backend.dto.auth.ForgotPasswordVerifyDto;
import com.smartcareer.backend.dto.auth.RegisterOtpRequestDto;
import com.smartcareer.backend.dto.auth.RegisterOtpVerifyDto;
import com.smartcareer.backend.entity.OtpVerification;
import com.smartcareer.backend.entity.Role;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.exception.CooldownActiveException;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.security.JwtService;
import com.smartcareer.backend.service.EmailService;
import com.smartcareer.backend.service.OtpService;
import com.smartcareer.backend.service.RateLimiterService;
import com.smartcareer.backend.service.SmsService;
import com.smartcareer.backend.service.StudentService;
import com.smartcareer.backend.service.TokenSecurityService;
import com.smartcareer.backend.util.PhoneUtils;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    @Value("${app.admin.registration-code:${ADMIN_REGISTRATION_CODE:}}")
    private String adminRegistrationCode;

    @Value("${app.frontend.url:http://localhost:5175}")
    private String appFrontendUrl;

    private final StudentService studentService;
    private final JwtService jwtService;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final OtpService otpService;
    private final EmailService emailService;
    private final SmsService smsService;
    private final RateLimiterService rateLimiterService;
    private final TokenSecurityService tokenSecurityService;

    public AuthController(StudentService studentService,
                          JwtService jwtService,
                          StudentRepository studentRepository,
                          PasswordEncoder passwordEncoder,
                          OtpService otpService,
                          EmailService emailService,
                          SmsService smsService,
                          RateLimiterService rateLimiterService,
                          TokenSecurityService tokenSecurityService) {
        this.studentService = studentService;
        this.jwtService = jwtService;
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
        this.otpService = otpService;
        this.emailService = emailService;
        this.smsService = smsService;
        this.rateLimiterService = rateLimiterService;
        this.tokenSecurityService = tokenSecurityService;
    }

    private String getClientIp(HttpServletRequest request) {
        if (request == null) return "127.0.0.1";
        String xf = request.getHeader("X-Forwarded-For");
        if (xf != null && !xf.isBlank()) {
            return xf.split(",")[0].trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "127.0.0.1";
    }

    private String maskPhone(String phone) {
        if (phone == null || phone.length() < 4) return "****";
        if (phone.length() <= 6) return phone.substring(0, 2) + "****";
        return phone.substring(0, 3) + " ***** " + phone.substring(phone.length() - 2);
    }

    private String maskDestination(String dest) {
        if (dest == null) return "****";
        if (dest.contains("@")) {
            int at = dest.indexOf('@');
            if (at <= 2) return "***" + dest.substring(at);
            return dest.substring(0, 2) + "***" + dest.substring(at);
        }
        return maskPhone(dest);
    }

    private String resolveFrontendBaseUrl() {
        try {
            org.springframework.web.context.request.RequestAttributes attribs = org.springframework.web.context.request.RequestContextHolder.getRequestAttributes();
            if (attribs instanceof org.springframework.web.context.request.ServletRequestAttributes) {
                HttpServletRequest request = ((org.springframework.web.context.request.ServletRequestAttributes) attribs).getRequest();
                if (request != null) {
                    String origin = request.getHeader("Origin");
                    if (origin != null && !origin.isBlank() && !origin.equalsIgnoreCase("null")) {
                        return origin.replaceAll("/+$", "");
                    }
                    String referer = request.getHeader("Referer");
                    if (referer != null && !referer.isBlank()) {
                        try {
                            java.net.URI uri = new java.net.URI(referer);
                            String scheme = uri.getScheme();
                            String host = uri.getHost();
                            int port = uri.getPort();
                            if (scheme != null && host != null) {
                                if (port != -1 && ((scheme.equals("http") && port != 80) || (scheme.equals("https") && port != 443))) {
                                    return scheme + "://" + host + ":" + port;
                                }
                                return scheme + "://" + host;
                            }
                        } catch (Exception ignored) {}
                    }
                }
            }
        } catch (Exception ignored) {}
        if (appFrontendUrl != null && !appFrontendUrl.isBlank()) {
            return appFrontendUrl.replaceAll("/+$", "");
        }
        return "http://localhost:5175";
    }

    private Optional<Student> lookupStudent(String identifier) {
        if (identifier == null || identifier.isBlank()) return Optional.empty();
        String id = identifier.trim();
        if (id.contains("@")) {
            return studentRepository.findByEmail(id.toLowerCase());
        }
        String normalizedPhone = PhoneUtils.normalizePhone(id);
        String raw10 = PhoneUtils.extract10Digits(id);
        return studentRepository.findByPhoneAnyFormat(normalizedPhone, raw10);
    }

    // =========================================================================
    // STUDENT REGISTRATION: OTP-VERIFIED FLOW
    // =========================================================================

    @PostMapping("/register/request-otp")
    public ResponseEntity<?> requestRegisterOtp(@Valid @RequestBody RegisterOtpRequestDto request) {
        // Password confirmation check
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Passwords do not match."));
        }

        String email = request.getEmail() != null && !request.getEmail().isBlank() ? request.getEmail().trim().toLowerCase() : null;
        String phone = request.getPhone() != null && !request.getPhone().isBlank() ? request.getPhone().trim() : null;

        // Channel determination: explicitly passed, or inferred from fields
        String channel = request.getChannel() != null && !request.getChannel().trim().isBlank()
                ? request.getChannel().trim().toUpperCase()
                : (email != null && phone == null ? "EMAIL" : "SMS");

        if ("EMAIL".equalsIgnoreCase(channel)) {
            if (email == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Email address is required for email verification."));
            }
            if (!email.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {
                return ResponseEntity.badRequest().body(Map.of("message", "Please enter a valid email address."));
            }
            if (studentRepository.existsByEmail(email)) {
                return ResponseEntity.badRequest().body(Map.of("message", "This email address is already registered."));
            }
            if (!emailService.isConfigured()) {
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                        "message", "Email provider configuration required: please configure MAIL_HOST, MAIL_PORT, MAIL_USERNAME, and MAIL_PASSWORD.",
                        "error", "EMAIL_PROVIDER_NOT_CONFIGURED"
                ));
            }

            try {
                otpService.generateAndSendOtp("REGISTRATION", email, "EMAIL");
            } catch (CooldownActiveException e) {
                throw e;
            } catch (Exception e) {
                logger.error("Failed to send registration OTP email to {}: {}", email, e.getMessage());
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                        "message", "Failed to send verification email. Please try again later."
                ));
            }

            Map<String, Object> resp = new HashMap<>();
            resp.put("message", "Verification code sent to " + maskDestination(email));
            resp.put("destination", email);
            resp.put("channel", "EMAIL");
            resp.put("maskedDestination", maskDestination(email));
            resp.put("cooldownSeconds", 60);
            resp.put("expiresInSeconds", 300);

            return ResponseEntity.ok(resp);
        } else {
            // SMS channel
            if (phone == null || phone.length() < 7) {
                return ResponseEntity.badRequest().body(Map.of("message", "Please enter a valid phone number."));
            }
            if (studentRepository.existsByPhone(phone)
                    || (phone.startsWith("+91") && studentRepository.existsByPhone(phone.substring(3).trim()))
                    || (!phone.startsWith("+") && phone.length() == 10 && studentRepository.existsByPhone("+91" + phone))) {
                return ResponseEntity.badRequest().body(Map.of("message", "This phone number is already registered."));
            }
            if (email != null) {
                if (!email.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {
                    return ResponseEntity.badRequest().body(Map.of("message", "Please enter a valid email address."));
                }
                if (studentRepository.existsByEmail(email)) {
                    return ResponseEntity.badRequest().body(Map.of("message", "This email address is already registered."));
                }
            }

            if (!smsService.isConfigured()) {
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                        "message", "SMS provider configuration required",
                        "error", "SMS_PROVIDER_NOT_CONFIGURED"
                ));
            }

            // Generate & dispatch SMS OTP
            otpService.generateAndSendOtp("REGISTRATION", phone, "SMS");

            Map<String, Object> resp = new HashMap<>();
            resp.put("message", "Verification code sent to " + maskPhone(phone));
            resp.put("phone", phone);
            resp.put("destination", phone);
            resp.put("channel", "SMS");
            resp.put("maskedPhone", maskPhone(phone));
            resp.put("maskedDestination", maskPhone(phone));
            resp.put("cooldownSeconds", 60);
            resp.put("expiresInSeconds", 300);

            return ResponseEntity.ok(resp);
        }
    }

    @PostMapping("/register/resend-otp")
    public ResponseEntity<?> resendRegisterOtp(@RequestBody Map<String, String> body) {
        String destination = body.get("destination");
        if (destination == null || destination.isBlank()) {
            destination = body.get("email");
        }
        if (destination == null || destination.isBlank()) {
            destination = body.get("phone");
        }
        if (destination == null || destination.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email or phone number is required."));
        }
        destination = destination.trim();

        boolean isEmail = destination.contains("@");
        String channel = body.get("channel");
        if (channel == null || channel.isBlank()) {
            channel = isEmail ? "EMAIL" : "SMS";
        } else {
            channel = channel.trim().toUpperCase();
        }

        if ("EMAIL".equalsIgnoreCase(channel)) {
            if (!emailService.isConfigured()) {
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                        "message", "Email provider configuration required: please configure MAIL_HOST, MAIL_PORT, MAIL_USERNAME, and MAIL_PASSWORD.",
                        "error", "EMAIL_PROVIDER_NOT_CONFIGURED"
                ));
            }
            otpService.generateAndSendOtp("REGISTRATION", destination.toLowerCase(), "EMAIL");
            Map<String, Object> resp = new HashMap<>();
            resp.put("message", "New verification code sent to " + maskDestination(destination));
            resp.put("destination", destination.toLowerCase());
            resp.put("channel", "EMAIL");
            resp.put("cooldownSeconds", 60);
            resp.put("expiresInSeconds", 300);
            return ResponseEntity.ok(resp);
        } else {
            if (!smsService.isConfigured()) {
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                        "message", "SMS provider configuration required",
                        "error", "SMS_PROVIDER_NOT_CONFIGURED"
                ));
            }
            otpService.generateAndSendOtp("REGISTRATION", destination, "SMS");
            Map<String, Object> resp = new HashMap<>();
            resp.put("message", "New verification code sent to " + maskPhone(destination));
            resp.put("phone", destination);
            resp.put("destination", destination);
            resp.put("channel", "SMS");
            resp.put("cooldownSeconds", 60);
            resp.put("expiresInSeconds", 300);
            return ResponseEntity.ok(resp);
        }
    }

    @PostMapping("/register/verify-otp")
    public ResponseEntity<?> verifyRegisterOtpAndCreateAccount(@Valid @RequestBody RegisterOtpVerifyDto request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Passwords do not match."));
        }

        String phone = request.getPhone() != null && !request.getPhone().isBlank() ? request.getPhone().trim() : null;
        String email = request.getEmail() != null && !request.getEmail().isBlank() ? request.getEmail().trim().toLowerCase() : null;

        String channel = request.getChannel() != null && !request.getChannel().isBlank()
                ? request.getChannel().trim().toUpperCase()
                : (email != null && phone == null ? "EMAIL" : "SMS");

        String destination = "EMAIL".equalsIgnoreCase(channel) ? email : phone;
        if (destination == null || destination.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Verification destination is required."));
        }

        // Verify OTP against stored BCrypt hash
        otpService.verifyOtp("REGISTRATION", destination, request.getOtp());

        // Re-check duplicates before creating
        if (email != null && studentRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(Map.of("message", "This email address is already registered."));
        }
        if (phone != null && studentRepository.existsByPhone(phone)) {
            return ResponseEntity.badRequest().body(Map.of("message", "This phone number is already registered."));
        }

        // Create verified student account
        Student student = new Student();
        student.setName(request.getName().trim());
        student.setEmail(email);
        student.setPhone(phone);
        student.setPassword(passwordEncoder.encode(request.getPassword()));
        student.setRole(Role.STUDENT);
        student.setPhoneVerified(phone != null && !"EMAIL".equalsIgnoreCase(channel));
        student.setEmailVerified("EMAIL".equalsIgnoreCase(channel));

        Student saved = studentRepository.save(student);

        String identifier = saved.getEmail() != null ? saved.getEmail() : saved.getPhone();
        String token = jwtService.generateToken(saved.getId(), identifier, saved.getRole().name());

        Map<String, Object> response = new HashMap<>();
        String successMsg = "EMAIL".equalsIgnoreCase(channel)
                ? "Account created successfully! Email address verified."
                : "Account created successfully! Phone number verified.";
        response.put("message", successMsg);
        response.put("token", token);
        response.put("studentId", saved.getId());
        response.put("name", saved.getName());
        response.put("role", saved.getRole().name());
        if (saved.getEmail() != null) response.put("email", saved.getEmail());
        if (saved.getPhone() != null) response.put("phone", saved.getPhone());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // =========================================================================
    // LEGACY DIRECT STUDENT REGISTRATION (FOR ADMIN / TESTING FALLBACK)
    // =========================================================================

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            if (!request.getPassword().equals(request.getConfirmPassword())) {
                return ResponseEntity.badRequest().body(Map.of("message", "Passwords do not match."));
            }

            boolean hasEmail = request.getEmail() != null && !request.getEmail().isBlank();
            if (hasEmail && !emailService.isConfigured()) {
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                        "message", "Email provider configuration required: please configure MAIL_HOST, MAIL_PORT, MAIL_USERNAME, and MAIL_PASSWORD.",
                        "error", "EMAIL_PROVIDER_NOT_CONFIGURED"
                ));
            }

            Student student = studentService.registerStudent(request);

            if (hasEmail) {
                student.setEmailVerified(false);
                studentRepository.save(student);

                try {
                    String rawToken = tokenSecurityService.createEmailVerificationToken(student);
                    String baseUrl = resolveFrontendBaseUrl();
                    String verificationUrl = baseUrl + "/verify-email?token=" + rawToken;
                    emailService.sendVerificationEmail(student.getEmail(), student.getName(), verificationUrl);
                } catch (Exception e) {
                    logger.error("Failed to send verification email to {}: {}", student.getEmail(), e.getMessage());
                    return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                            "message", "Account created, but we couldn't send the verification email right now. Please try requesting a new verification link.",
                            "email", student.getEmail(),
                            "requiresVerification", true,
                            "studentId", student.getId()
                    ));
                }
            }

            Map<String, Object> response = new HashMap<>();
            if (hasEmail) {
                response.put("message", "Account created! Please check your email to verify your account.");
                response.put("email", student.getEmail());
                response.put("requiresVerification", true);
            } else {
                response.put("message", "Account created successfully!");
                response.put("requiresVerification", false);
            }
            response.put("studentId", student.getId());
            response.put("name", student.getName());
            response.put("role", student.getRole().name());

            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // =========================================================================
    // EMAIL VERIFICATION & DIAGNOSTIC ENDPOINTS
    // =========================================================================

    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestBody Map<String, String> body) {
        String token = body.get("token");
        if (token == null || token.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Verification token is required."));
        }

        try {
            Student student = tokenSecurityService.verifyEmailToken(token.trim());

            if (emailService.isConfigured() && student.getEmail() != null) {
                try {
                    emailService.sendWelcomeEmail(student.getEmail(), student.getName());
                } catch (Exception e) {
                    logger.warn("Failed to dispatch welcome email: {}", e.getMessage());
                }
            }

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Email verified successfully! You can now log in to your account.");
            response.put("email", student.getEmail());
            response.put("verified", true);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            logger.error("Error during email verification: {}", e.getMessage());
            return ResponseEntity.internalServerError().body(Map.of("message", "An unexpected error occurred during email verification."));
        }
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<?> resendVerificationEmail(@RequestBody Map<String, String> body,
                                                     HttpServletRequest servletRequest) {
        String email = body.get("email");
        if (email == null || email.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email address is required."));
        }
        email = email.trim().toLowerCase();

        String clientIp = getClientIp(servletRequest);
        if (!rateLimiterService.tryAcquire("RESEND_IP_" + clientIp, 5, Duration.ofMinutes(1))) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Too many requests. Please try again in a minute."));
        }
        if (!rateLimiterService.tryAcquire("RESEND_EMAIL_" + email, 5, Duration.ofMinutes(10))) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Too many verification requests for this email. Please wait a few minutes."));
        }

        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        String safeMsg = "If an unverified account exists with that email, a new verification link has been sent.";

        if (studentOpt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", safeMsg, "cooldownSeconds", 60));
        }

        Student student = studentOpt.get();
        if (Boolean.TRUE.equals(student.getEmailVerified())) {
            return ResponseEntity.badRequest().body(Map.of("message", "This email address is already verified. Please log in."));
        }

        long cooldown = tokenSecurityService.getEmailVerificationCooldownRemaining(student);
        if (cooldown > 0) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of(
                    "error", "COOLDOWN_ACTIVE",
                    "message", "Please wait " + cooldown + " seconds before requesting another verification email.",
                    "cooldownSeconds", cooldown
            ));
        }

        if (!emailService.isConfigured()) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "message", "Email provider configuration required: please configure MAIL_HOST, MAIL_PORT, MAIL_USERNAME, and MAIL_PASSWORD.",
                    "error", "EMAIL_PROVIDER_NOT_CONFIGURED"
            ));
        }

        try {
            String rawToken = tokenSecurityService.createEmailVerificationToken(student);
            String baseUrl = resolveFrontendBaseUrl();
            String verificationUrl = baseUrl + "/verify-email?token=" + rawToken;
            emailService.sendVerificationEmail(student.getEmail(), student.getName(), verificationUrl);

            return ResponseEntity.ok(Map.of(
                    "message", "A new verification email has been sent to " + maskDestination(email) + ". Please check your inbox.",
                    "cooldownSeconds", 60
            ));
        } catch (Exception e) {
            logger.error("Failed to resend verification email: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "message", "We couldn't send the verification email right now. Please try again later."
            ));
        }
    }

    @PostMapping("/validate-reset-token")
    public ResponseEntity<?> validateResetToken(@RequestBody Map<String, String> body) {
        String token = body.get("token");
        if (token == null || token.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("valid", false, "message", "Reset token is required."));
        }
        try {
            tokenSecurityService.validatePasswordResetToken(token.trim());
            return ResponseEntity.ok(Map.of("valid", true));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("valid", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/test-email")
    public ResponseEntity<?> sendTestEmail(@RequestBody Map<String, String> body) {
        String to = body.get("to");
        if (to == null || to.trim().isBlank()) {
            to = body.get("email");
        }
        if (to == null || to.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of(
                    "status", "BAD_REQUEST",
                    "message", "Recipient email address ('to' or 'email') is required."
            ));
        }
        to = to.trim().toLowerCase();

        if (!emailService.isConfigured()) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "status", "MISSING_CONFIG",
                    "message", "Email provider configuration required: please configure MAIL_HOST, MAIL_PORT, MAIL_USERNAME, and MAIL_PASSWORD in backend/application-local.properties.",
                    "error", "EMAIL_PROVIDER_NOT_CONFIGURED"
            ));
        }

        try {
            emailService.sendTestEmail(to);
            return ResponseEntity.ok(Map.of(
                    "status", "SUCCESS",
                    "message", "Test email sent successfully to " + to,
                    "recipient", to
            ));
        } catch (Exception e) {
            Throwable root = getRootCause(e);
            String rootMsg = root != null ? root.getMessage() : e.getMessage();
            logger.error("Test email delivery failed: {}", rootMsg, e);

            if (root instanceof jakarta.mail.AuthenticationFailedException
                    || (rootMsg != null && (rootMsg.contains("535")
                    || rootMsg.contains("Authentication failed")
                    || rootMsg.contains("Bad credentials")
                    || rootMsg.contains("Username and Password not accepted")))) {
                return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of(
                        "status", "AUTH_FAILED",
                        "error", "SMTP_AUTHENTICATION_FAILED",
                        "message", "SMTP authentication failed: Bad credentials or App Password required. If using Gmail, make sure 2-Step Verification is ON and generate a 16-character App Password (not your regular account password)."
                ));
            } else if (root instanceof java.net.ConnectException
                    || (root != null && root.getClass().getSimpleName().contains("MailConnectException"))
                    || (rootMsg != null && (rootMsg.contains("Connection refused")
                    || rootMsg.contains("timed out")
                    || rootMsg.contains("ConnectException")))) {
                return ResponseEntity.status(HttpStatus.GATEWAY_TIMEOUT).body(Map.of(
                        "status", "CONNECTION_FAILED",
                        "error", "SMTP_CONNECTION_FAILED",
                        "message", "SMTP host connection failed: Unable to connect to SMTP server. Please verify MAIL_HOST, MAIL_PORT, and firewall settings."
                ));
            } else if (root instanceof jakarta.mail.SendFailedException
                    || (rootMsg != null && rootMsg.contains("Invalid Addresses"))) {
                return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(Map.of(
                        "status", "MESSAGE_REJECTED",
                        "error", "SMTP_RECIPIENT_REJECTED",
                        "message", "Recipient address rejected by mail server: " + rootMsg
                ));
            } else {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                        "status", "DELIVERY_ERROR",
                        "error", "EMAIL_DELIVERY_ERROR",
                        "message", "Email delivery failed: " + rootMsg
                ));
            }
        }
    }

    // =========================================================================
    // FORGOT PASSWORD: OTP-VERIFIED FLOW
    // =========================================================================

    @PostMapping({"/forgot-password", "/forgot-password/request-otp"})
    public ResponseEntity<?> requestForgotPasswordOtp(@Valid @RequestBody ForgotPasswordRequestDto request,
                                                      HttpServletRequest servletRequest) {
        String id = request.getIdentifier().trim();
        String clientIp = getClientIp(servletRequest);

        // 1. Rate Limiting by IP (max 5 requests per minute)
        if (!rateLimiterService.tryAcquire("FORGOT_IP_" + clientIp, 5, Duration.ofMinutes(1))) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Too many verification requests from this IP. Please try again in a minute."));
        }

        // 2. Rate Limiting by Identifier (max 5 requests per 10 minutes)
        if (!rateLimiterService.tryAcquire("FORGOT_ID_" + id.toLowerCase(), 5, Duration.ofMinutes(10))) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Too many verification requests for this account. Please wait a few minutes before trying again."));
        }

        // 3. Determine requested verification channel
        boolean isEmailFormat = id.contains("@");
        String channel;
        if (request.getChannel() != null && !request.getChannel().trim().isBlank()) {
            channel = request.getChannel().trim().toUpperCase();
        } else {
            channel = isEmailFormat ? "EMAIL" : "SMS";
        }

        // 4. Validate Provider Configuration (Strict check - no fake delivery!)
        if ("EMAIL".equalsIgnoreCase(channel) && !emailService.isConfigured()) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "message", "Email provider configuration required",
                    "error", "EMAIL_PROVIDER_NOT_CONFIGURED"
            ));
        }

        if ("SMS".equalsIgnoreCase(channel) && !smsService.isConfigured()) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "message", "SMS provider configuration required",
                    "error", "SMS_PROVIDER_NOT_CONFIGURED"
            ));
        }

        // 5. Account Lookup
        Optional<Student> studentOpt = lookupStudent(id);

        // Generic safe message to prevent user enumeration
        String safeMessage = "If an account exists for this information, a verification code has been sent.";

        if (studentOpt.isEmpty()) {
            logger.info("Password reset requested for non-existent identifier: {}", maskDestination(id));
            return ResponseEntity.ok(Map.of(
                    "message", safeMessage,
                    "destination", maskDestination(id),
                    "cooldownSeconds", 60,
                    "expiresInSeconds", 300
            ));
        }

        Student student = studentOpt.get();
        String destination;
        if ("EMAIL".equalsIgnoreCase(channel)) {
            destination = student.getEmail();
            if (destination == null || destination.isBlank()) {
                if (student.getPhone() != null && smsService.isConfigured()) {
                    channel = "SMS";
                    destination = student.getPhone();
                }
            }
        } else {
            destination = student.getPhone();
            if (destination == null || destination.isBlank()) {
                if (student.getEmail() != null && emailService.isConfigured()) {
                    channel = "EMAIL";
                    destination = student.getEmail();
                }
            }
        }

        if (destination == null || destination.isBlank()) {
            return ResponseEntity.ok(Map.of(
                    "message", safeMessage,
                    "destination", maskDestination(id),
                    "cooldownSeconds", 60,
                    "expiresInSeconds", 300
            ));
        }

        // 6. Generate and deliver via real service
        try {
            if ("EMAIL".equalsIgnoreCase(channel)) {
                // Dispatch real 6-digit OTP code to the user's email inbox for ForgotPasswordModal
                otpService.generateAndSendOtp("PASSWORD_RESET", destination, "EMAIL");
            } else {
                otpService.generateAndSendOtp("PASSWORD_RESET", destination, channel);
            }
        } catch (CooldownActiveException e) {
            throw e;
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            logger.error("Error during password reset OTP dispatch: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "message", "We couldn't send the verification code right now. Please try again later."
            ));
        }

        Map<String, Object> resp = new HashMap<>();
        resp.put("message", safeMessage);
        resp.put("channel", channel);
        resp.put("destination", maskDestination(destination));
        resp.put("cooldownSeconds", 60);
        resp.put("expiresInSeconds", 300);

        return ResponseEntity.ok(resp);
    }

    @PostMapping({"/verify-reset-otp", "/forgot-password/verify-otp"})
    public ResponseEntity<?> verifyForgotPasswordOtp(@Valid @RequestBody ForgotPasswordVerifyDto request) {
        String id = request.getIdentifier().trim();
        Optional<Student> studentOpt = lookupStudent(id);

        if (studentOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid request or account not found."));
        }

        Student student = studentOpt.get();
        String destination = id.contains("@") ? student.getEmail() : student.getPhone();
        if (destination == null || destination.isBlank()) {
            destination = id.contains("@") ? student.getPhone() : student.getEmail();
        }

        // Verify OTP against BCrypt hash
        otpService.verifyOtp("PASSWORD_RESET", destination, request.getOtp());

        // Issue cryptographically secure password reset token (valid for password reset)
        String resetToken = tokenSecurityService.createPasswordResetToken(student);

        return ResponseEntity.ok(Map.of(
                "message", "Verification code confirmed successfully.",
                "resetToken", resetToken
        ));
    }

    @PostMapping({"/reset-password", "/forgot-password/reset"})
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> body) {
        String token = body.get("token");
        if (token == null || token.isBlank()) {
            token = body.get("resetToken");
        }
        String newPassword = body.get("newPassword");
        String confirmPassword = body.get("confirmPassword");
        String identifier = body.get("identifier");

        if (token == null || token.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Password reset token is required."));
        }
        if (newPassword == null || newPassword.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "New password is required."));
        }
        if (newPassword.length() < 8) {
            return ResponseEntity.badRequest().body(Map.of("message", "Password must be at least 8 characters long."));
        }
        if (!newPassword.equals(confirmPassword)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Passwords do not match."));
        }

        try {
            Student student = tokenSecurityService.consumePasswordResetToken(token.trim());
            student.setPassword(passwordEncoder.encode(newPassword));
            studentRepository.save(student);

            if (student.getEmail() != null) {
                otpService.invalidateAllForDestinationAndPurpose(student.getEmail(), "PASSWORD_RESET");
            }
            if (student.getPhone() != null) {
                otpService.invalidateAllForDestinationAndPurpose(student.getPhone(), "PASSWORD_RESET");
            }

            if (student.getEmail() != null && emailService.isConfigured()) {
                try {
                    emailService.sendPasswordResetSuccessEmail(student.getEmail(), student.getName());
                } catch (Exception e) {
                    logger.warn("Failed to dispatch password reset confirmation email: {}", e.getMessage());
                }
            }

            return ResponseEntity.ok(Map.of("message", "Password reset successful. Please log in with your new password."));
        } catch (IllegalArgumentException | IllegalStateException linkEx) {
            if (identifier != null && !identifier.isBlank() && jwtService.validatePasswordResetToken(token, identifier)) {
                Optional<Student> studentOpt = lookupStudent(identifier);
                if (studentOpt.isPresent()) {
                    Student student = studentOpt.get();
                    student.setPassword(passwordEncoder.encode(newPassword));
                    studentRepository.save(student);
                    jwtService.invalidatePasswordResetToken(token);

                    if (student.getEmail() != null && emailService.isConfigured()) {
                        try {
                            emailService.sendPasswordResetSuccessEmail(student.getEmail(), student.getName());
                        } catch (Exception e) {
                            logger.warn("Failed to dispatch password reset confirmation email: {}", e.getMessage());
                        }
                    }

                    return ResponseEntity.ok(Map.of("message", "Password reset successful. Please log in with your new password."));
                }
            }
            return ResponseEntity.badRequest().body(Map.of("message", linkEx.getMessage()));
        }
    }

    // =========================================================================
    // STUDENT LOGIN
    // =========================================================================

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            Student student = studentService.loginStudent(request);

            String identifier = (student.getEmail() != null && student.getEmail().equalsIgnoreCase(request.getIdentifier().trim()))
                    ? student.getEmail()
                    : student.getPhone();

            String token = jwtService.generateToken(
                    student.getId(),
                    identifier,
                    student.getRole().name()
            );

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Login successful");
            response.put("token", token);
            response.put("studentId", student.getId());
            response.put("name", student.getName());
            response.put("role", student.getRole().name());

            if (student.getEmail() != null) response.put("email", student.getEmail());
            if (student.getPhone() != null) response.put("phone", student.getPhone());

            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", e.getMessage()));
        }
    }

    // =========================================================================
    // ADMIN REGISTRATION (OTP-VERIFIED FLOW) & LOGIN
    // =========================================================================

    @PostMapping("/admin/register/request-otp")
    public ResponseEntity<?> requestAdminRegisterOtp(@Valid @RequestBody AdminRegisterRequest request) {
        if (adminRegistrationCode == null || adminRegistrationCode.trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Admin registration is currently disabled on this server."));
        }
        if (!adminRegistrationCode.trim().equals(request.getAdminCode() != null ? request.getAdminCode().trim() : "")) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid admin registration code."));
        }
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Passwords do not match."));
        }
        if (request.getPassword().length() < 8) {
            return ResponseEntity.badRequest().body(Map.of("message", "Password must be at least 8 characters."));
        }
        String email = request.getEmail().trim().toLowerCase();
        if (studentRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(Map.of("message", "This email address is already registered."));
        }

        if (!emailService.isConfigured()) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "message", "Email provider configuration required",
                    "error", "EMAIL_PROVIDER_NOT_CONFIGURED"
            ));
        }

        otpService.generateAndSendOtp("ACCOUNT_VERIFICATION", email, "EMAIL");

        Map<String, Object> resp = new HashMap<>();
        resp.put("message", "Verification code sent to " + maskDestination(email));
        resp.put("email", email);
        resp.put("maskedEmail", maskDestination(email));
        resp.put("cooldownSeconds", 60);
        resp.put("expiresInSeconds", 300);

        return ResponseEntity.ok(resp);
    }

    @PostMapping("/admin/register/verify-otp")
    public ResponseEntity<?> verifyAdminRegisterOtpAndCreateAccount(@RequestBody Map<String, String> body) {
        String name = body.get("name");
        String email = body.get("email");
        String password = body.get("password");
        String confirmPassword = body.get("confirmPassword");
        String adminCode = body.get("adminCode");
        String otp = body.get("otp");

        if (name == null || name.isBlank() || email == null || email.isBlank() ||
            password == null || password.isBlank() || adminCode == null || adminCode.isBlank() ||
            otp == null || otp.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "All fields including verification code are required."));
        }

        if (adminRegistrationCode == null || adminRegistrationCode.trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Admin registration is currently disabled on this server."));
        }
        if (!adminRegistrationCode.trim().equals(adminCode.trim())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid admin registration code."));
        }
        if (!password.equals(confirmPassword)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Passwords do not match."));
        }
        if (password.length() < 8) {
            return ResponseEntity.badRequest().body(Map.of("message", "Password must be at least 8 characters."));
        }
        String cleanEmail = email.trim().toLowerCase();
        if (studentRepository.existsByEmail(cleanEmail)) {
            return ResponseEntity.badRequest().body(Map.of("message", "This email address is already registered."));
        }

        // Verify OTP against BCrypt hash
        otpService.verifyOtp("ACCOUNT_VERIFICATION", cleanEmail, otp.trim());

        Student admin = new Student();
        admin.setName(name.trim());
        admin.setEmail(cleanEmail);
        admin.setPassword(passwordEncoder.encode(password));
        admin.setRole(Role.ADMIN);
        admin.setEmailVerified(true);

        Student saved = studentRepository.save(admin);
        String token = jwtService.generateToken(saved.getId(), saved.getEmail(), saved.getRole().name());

        Map<String, Object> resp = new HashMap<>();
        resp.put("message", "Admin account created successfully! Email verified.");
        resp.put("token", token);
        resp.put("userId", saved.getId());
        resp.put("name", saved.getName());
        resp.put("role", saved.getRole().name());
        resp.put("email", saved.getEmail());

        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }

    // =========================================================================
    // UNIFIED CLIENT-AGNOSTIC OTP ENDPOINTS (PORTABLE WEB + MOBILE)
    // =========================================================================

    @PostMapping("/otp/request")
    public ResponseEntity<?> requestUnifiedOtp(@RequestBody Map<String, String> body,
                                              HttpServletRequest servletRequest) {
        String identifier = body.get("identifier");
        if (identifier == null || identifier.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Destination identifier (email or phone) is required."));
        }
        identifier = identifier.trim();

        String rawPurpose = body.get("purpose");
        String purpose = otpService.canonicalPurpose(rawPurpose);

        String clientIp = getClientIp(servletRequest);
        if (!rateLimiterService.tryAcquire("OTP_REQ_IP_" + clientIp, 5, Duration.ofMinutes(1))) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Too many verification requests from this IP. Please try again in a minute."));
        }
        if (!rateLimiterService.tryAcquire("OTP_REQ_ID_" + identifier.toLowerCase(), 5, Duration.ofMinutes(10))) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Too many verification requests for this identifier. Please wait a few minutes before trying again."));
        }

        String reqChannel = body.get("channel");
        String channel;
        if (reqChannel != null && !reqChannel.trim().isBlank()) {
            channel = reqChannel.trim().toUpperCase();
        } else {
            channel = identifier.contains("@") ? "EMAIL" : "SMS";
        }

        // Validate provider configuration
        if ("EMAIL".equalsIgnoreCase(channel) && !emailService.isConfigured()) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "message", "Email provider configuration required",
                    "error", "EMAIL_PROVIDER_NOT_CONFIGURED"
            ));
        }
        if ("SMS".equalsIgnoreCase(channel) && !smsService.isConfigured()) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "message", "SMS provider configuration required",
                    "error", "SMS_PROVIDER_NOT_CONFIGURED"
            ));
        }

        if ("PASSWORD_RESET".equals(purpose)) {
            Optional<Student> studentOpt = lookupStudent(identifier);
            String safeMsg = "If an account exists for this information, a verification code has been sent.";
            if (studentOpt.isEmpty()) {
                return ResponseEntity.ok(Map.of(
                        "message", safeMsg,
                        "destination", maskDestination(identifier),
                        "purpose", purpose,
                        "channel", channel,
                        "cooldownSeconds", 60,
                        "expiresInSeconds", 300
                ));
            }
            Student student = studentOpt.get();
            String destination = "EMAIL".equalsIgnoreCase(channel) ? student.getEmail() : student.getPhone();
            if (destination == null || destination.isBlank()) {
                destination = "EMAIL".equalsIgnoreCase(channel) ? student.getPhone() : student.getEmail();
                channel = destination != null && destination.contains("@") ? "EMAIL" : "SMS";
            }
            if (destination != null && !destination.isBlank()) {
                otpService.generateAndSendOtp(purpose, destination, channel);
            }
            return ResponseEntity.ok(Map.of(
                    "message", safeMsg,
                    "destination", maskDestination(destination != null ? destination : identifier),
                    "purpose", purpose,
                    "channel", channel,
                    "cooldownSeconds", 60,
                    "expiresInSeconds", 300
            ));
        }

        // ACCOUNT_VERIFICATION or PASSWORD_CHANGE
        otpService.generateAndSendOtp(purpose, identifier, channel);
        return ResponseEntity.ok(Map.of(
                "message", "Verification code sent to " + maskDestination(identifier),
                "destination", maskDestination(identifier),
                "purpose", purpose,
                "channel", channel,
                "cooldownSeconds", 60,
                "expiresInSeconds", 300
        ));
    }

    @PostMapping("/otp/verify")
    public ResponseEntity<?> verifyUnifiedOtp(@RequestBody Map<String, String> body) {
        String identifier = body.get("identifier");
        String otp = body.get("otp");
        String rawPurpose = body.get("purpose");

        if (identifier == null || identifier.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Destination identifier is required."));
        }
        if (otp == null || otp.trim().length() != 6) {
            return ResponseEntity.badRequest().body(Map.of("message", "Please enter a valid 6-digit verification code."));
        }
        String purpose = otpService.canonicalPurpose(rawPurpose);

        String destination = identifier.trim();
        Optional<Student> studentOpt = lookupStudent(destination);
        if ("PASSWORD_RESET".equals(purpose)) {
            if (studentOpt.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Invalid request or account not found."));
            }
            Student student = studentOpt.get();
            destination = identifier.contains("@") ? student.getEmail() : student.getPhone();
            if (destination == null || destination.isBlank()) {
                destination = identifier.contains("@") ? student.getPhone() : student.getEmail();
            }
        }

        otpService.verifyOtp(purpose, destination, otp.trim());

        Map<String, Object> resp = new HashMap<>();
        resp.put("message", "Verification code confirmed successfully.");
        resp.put("purpose", purpose);
        resp.put("verified", true);

        if ("PASSWORD_RESET".equals(purpose) && studentOpt.isPresent()) {
            String resetToken = jwtService.generatePasswordResetToken(studentOpt.get().getId(), identifier.trim());
            resp.put("resetToken", resetToken);
        } else if ("PASSWORD_CHANGE".equals(purpose) && studentOpt.isPresent()) {
            String changeAuthToken = jwtService.generatePasswordChangeAuthToken(studentOpt.get().getId(), identifier.trim());
            resp.put("changeAuthToken", changeAuthToken);
        }

        return ResponseEntity.ok(resp);
    }

    @PostMapping("/admin/register")
    public ResponseEntity<?> registerAdmin(@Valid @RequestBody AdminRegisterRequest request) {
        try {
            Student admin = studentService.registerAdmin(request);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Admin account created successfully");
            response.put("name", admin.getName());
            response.put("role", admin.getRole().name());
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/admin/login")
    public ResponseEntity<?> loginAdmin(@Valid @RequestBody LoginRequest request) {
        try {
            Student admin = studentService.loginAdmin(request);
            String token = jwtService.generateToken(admin.getId(), admin.getEmail(), admin.getRole().name());
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Admin login successful");
            response.put("token", token);
            response.put("userId", admin.getId());
            response.put("name", admin.getName());
            response.put("username", admin.getUsername() != null && !admin.getUsername().isBlank() ? admin.getUsername() : admin.getName());
            response.put("role", admin.getRole().name());
            response.put("email", admin.getEmail());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", e.getMessage()));
        }
    }

    // =========================================================================
    // EXCEPTION HANDLERS
    // =========================================================================

    @ExceptionHandler(CooldownActiveException.class)
    public ResponseEntity<?> handleCooldown(CooldownActiveException ex) {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of(
                "error", "COOLDOWN_ACTIVE",
                "message", ex.getMessage(),
                "cooldownSeconds", ex.getSecondsRemaining()
        ));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidationErrors(MethodArgumentNotValidException ex) {
        String msg = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(err -> err.getDefaultMessage())
                .orElse("Validation failed.");
        return ResponseEntity.badRequest().body(Map.of("message", msg));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<?> handleIllegalArgument(IllegalArgumentException ex) {
        return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<?> handleIllegalState(IllegalStateException ex) {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("message", ex.getMessage()));
    }

    private Throwable getRootCause(Throwable t) {
        Throwable cause = t;
        while (cause != null && cause.getCause() != null && cause.getCause() != cause) {
            cause = cause.getCause();
        }
        return cause;
    }
}