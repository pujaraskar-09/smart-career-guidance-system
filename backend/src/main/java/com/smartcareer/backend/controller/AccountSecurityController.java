package com.smartcareer.backend.controller;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.smartcareer.backend.dto.account.EmailChangeRequestDto;
import com.smartcareer.backend.dto.account.EmailVerifyRequestDto;
import com.smartcareer.backend.dto.account.OtpResendRequestDto;
import com.smartcareer.backend.dto.account.PasswordChangeRequestDto;
import com.smartcareer.backend.dto.account.PhoneChangeRequestDto;
import com.smartcareer.backend.dto.account.PhoneVerifyRequestDto;
import com.smartcareer.backend.dto.account.SecurityOverviewResponse;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.exception.CooldownActiveException;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.security.JwtService;
import com.smartcareer.backend.service.AccountSecurityService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/account")
public class AccountSecurityController {

    private final AccountSecurityService accountSecurityService;
    private final StudentRepository studentRepository;
    private final JwtService jwtService;

    public AccountSecurityController(AccountSecurityService accountSecurityService,
                                     StudentRepository studentRepository,
                                     JwtService jwtService) {
        this.accountSecurityService = accountSecurityService;
        this.studentRepository = studentRepository;
        this.jwtService = jwtService;
    }

    private Student getAuthenticatedStudent(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing or invalid authorization token.");
        }
        try {
            String token = authHeader.substring(7);
            Long studentId = jwtService.extractStudentId(token);
            if (studentId == null) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid authentication token: missing user identity.");
            }
            return studentRepository.findById(studentId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User account not found."));
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Failed to authenticate request: " + e.getMessage());
        }
    }

    // ==========================================
    // SECURITY OVERVIEW
    // ==========================================
    @GetMapping("/security-overview")
    public ResponseEntity<?> getSecurityOverview(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            Student student = getAuthenticatedStudent(authHeader);
            SecurityOverviewResponse overview = accountSecurityService.getSecurityOverview(student);
            return ResponseEntity.ok(overview);
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "An unexpected error occurred: " + e.getMessage()));
        }
    }

    // ==========================================
    // EMAIL CHANGE
    // ==========================================
    @PostMapping("/email/change/request")
    public ResponseEntity<?> requestEmailChange(
            @Valid @RequestBody EmailChangeRequestDto request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            Student student = getAuthenticatedStudent(authHeader);
            Map<String, Object> result = accountSecurityService.requestEmailChange(student, request.getNewEmail());
            return ResponseEntity.ok(result);
        } catch (CooldownActiveException e) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of(
                    "message", e.getMessage(),
                    "cooldownSeconds", e.getSecondsRemaining()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("message", e.getMessage()));
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to process email change request: " + e.getMessage()));
        }
    }

    @PostMapping("/email/change/verify")
    public ResponseEntity<?> verifyEmailChange(
            @Valid @RequestBody EmailVerifyRequestDto request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            Student student = getAuthenticatedStudent(authHeader);
            Map<String, Object> result = accountSecurityService.verifyEmailChange(
                    student, request.getNewEmail(), request.getOtp());
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to verify email change: " + e.getMessage()));
        }
    }

    // ==========================================
    // PHONE CHANGE
    // ==========================================
    @PostMapping("/phone/change/request")
    public ResponseEntity<?> requestPhoneChange(
            @Valid @RequestBody PhoneChangeRequestDto request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            Student student = getAuthenticatedStudent(authHeader);
            Map<String, Object> result = accountSecurityService.requestPhoneChange(student, request.getNewPhone());
            return ResponseEntity.ok(result);
        } catch (CooldownActiveException e) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of(
                    "message", e.getMessage(),
                    "cooldownSeconds", e.getSecondsRemaining()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("message", e.getMessage()));
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to process phone change request: " + e.getMessage()));
        }
    }

    @PostMapping("/phone/change/verify")
    public ResponseEntity<?> verifyPhoneChange(
            @Valid @RequestBody PhoneVerifyRequestDto request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            Student student = getAuthenticatedStudent(authHeader);
            Map<String, Object> result = accountSecurityService.verifyPhoneChange(
                    student, request.getNewPhone(), request.getOtp());
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to verify phone change: " + e.getMessage()));
        }
    }

    @PostMapping("/phone/update")
    public ResponseEntity<?> updatePhone(
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            Student student = getAuthenticatedStudent(authHeader);
            String newPhone = body.get("newPhone") != null ? body.get("newPhone") : body.get("phone");
            Map<String, Object> result = accountSecurityService.updatePhoneDirect(student, newPhone);
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to update phone number: " + e.getMessage()));
        }
    }

    // ==========================================
    // RESEND OTP
    // ==========================================
    @PostMapping("/otp/resend")
    public ResponseEntity<?> resendOtp(
            @Valid @RequestBody OtpResendRequestDto request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            Student student = getAuthenticatedStudent(authHeader);
            Map<String, Object> result = accountSecurityService.resendOtp(
                    student, request.getPurpose(), request.getDestination());
            return ResponseEntity.ok(result);
        } catch (CooldownActiveException e) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of(
                    "message", e.getMessage(),
                    "cooldownSeconds", e.getSecondsRemaining()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("message", e.getMessage()));
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to resend verification code: " + e.getMessage()));
        }
    }

    // ==========================================
    // PASSWORD CHANGE
    // ==========================================
    @PostMapping("/password/change/request-otp")
    public ResponseEntity<?> requestPasswordChangeOtp(
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            Student student = getAuthenticatedStudent(authHeader);
            String currentPassword = body.get("currentPassword");
            String channel = body.get("channel");
            Map<String, Object> result = accountSecurityService.requestPasswordChangeOtp(student, currentPassword, channel);
            return ResponseEntity.ok(result);
        } catch (CooldownActiveException e) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of(
                    "message", e.getMessage(),
                    "cooldownSeconds", e.getSecondsRemaining()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("message", e.getMessage()));
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to process security OTP request: " + e.getMessage()));
        }
    }

    @PostMapping("/password/change/verify-otp")
    public ResponseEntity<?> verifyPasswordChangeOtp(
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            Student student = getAuthenticatedStudent(authHeader);
            String otp = body.get("otp");
            Map<String, Object> result = accountSecurityService.verifyPasswordChangeOtpAndAuthorize(student, otp);
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to verify security code: " + e.getMessage()));
        }
    }

    @PostMapping("/password/change")
    public ResponseEntity<?> changePassword(
            @Valid @RequestBody PasswordChangeRequestDto request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            Student student = getAuthenticatedStudent(authHeader);
            if (request.getChangeAuthToken() != null && !request.getChangeAuthToken().isBlank()) {
                Map<String, Object> result = accountSecurityService.changePasswordWithAuthToken(
                        student, request.getChangeAuthToken(), request.getNewPassword(), request.getConfirmPassword());
                return ResponseEntity.ok(result);
            }
            Map<String, Object> result = accountSecurityService.changePassword(
                    student, request.getCurrentPassword(), request.getNewPassword(), request.getConfirmPassword());
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to change password: " + e.getMessage()));
        }
    }

    // ==========================================
    // ADMIN USERNAME CHANGE
    // ==========================================
    @PostMapping("/username/change")
    public ResponseEntity<?> changeUsername(
            @RequestBody Map<String, String> request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            Student student = getAuthenticatedStudent(authHeader);
            if (student.getRole() == null || !student.getRole().name().equals("ADMIN")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("message", "Only administrators can modify admin username credentials."));
            }

            String currentUsernameInput = request.get("currentUsername");
            String newUsernameInput = request.get("newUsername");
            String confirmNewUsernameInput = request.get("confirmNewUsername");

            // 1. Current username check
            String activeUsername = student.getUsername() != null && !student.getUsername().isBlank()
                    ? student.getUsername().trim()
                    : student.getName().trim();

            if (currentUsernameInput == null || currentUsernameInput.trim().isBlank()
                    || !currentUsernameInput.trim().equalsIgnoreCase(activeUsername)) {
                return ResponseEntity.badRequest().body(Map.of("message", "Current username is incorrect."));
            }

            // 2. New username empty check
            if (newUsernameInput == null || newUsernameInput.trim().isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("message", "New username cannot be empty."));
            }

            String newUsername = newUsernameInput.trim();

            // 3. Format validation
            if (!newUsername.matches("^[a-zA-Z0-9_.-]{3,30}$")) {
                return ResponseEntity.badRequest().body(Map.of(
                        "message", "New username must be 3-30 characters long and contain only letters, numbers, hyphens, dots, or underscores."
                ));
            }

            // 4. Confirmation match check
            if (confirmNewUsernameInput == null || !newUsername.equals(confirmNewUsernameInput.trim())) {
                return ResponseEntity.badRequest().body(Map.of("message", "New username and confirmation do not match."));
            }

            // 5. Uniqueness check (excluding current student)
            Optional<Student> existingByUsername = studentRepository.findByUsernameIgnoreCase(newUsername);
            if (existingByUsername.isPresent() && !existingByUsername.get().getId().equals(student.getId())) {
                return ResponseEntity.badRequest().body(Map.of("message", "Username is already in use."));
            }

            // Also check if matches another account's email
            if (studentRepository.existsByEmail(newUsername.toLowerCase())
                    && !newUsername.equalsIgnoreCase(student.getEmail())) {
                return ResponseEntity.badRequest().body(Map.of("message", "Username is already in use."));
            }

            // 6. Persist changes
            student.setUsername(newUsername);
            studentRepository.save(student);

            // Generate fresh token if needed
            String newToken = jwtService.generateToken(student.getId(), student.getEmail(), student.getRole().name());

            Map<String, Object> result = new HashMap<>();
            result.put("message", "Username updated successfully. Please log in again using your new username.");
            result.put("username", newUsername);
            result.put("newToken", newToken);
            result.put("requiresRelogin", true);

            return ResponseEntity.ok(result);

        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to update username: " + e.getMessage()));
        }
    }

    @org.springframework.web.bind.annotation.ExceptionHandler(org.springframework.web.bind.MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidationExceptions(
            org.springframework.web.bind.MethodArgumentNotValidException ex) {
        String errorMsg = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(org.springframework.validation.FieldError::getDefaultMessage)
                .orElse("Validation failed.");
        return ResponseEntity.badRequest().body(Map.of("message", errorMsg));
    }
}

