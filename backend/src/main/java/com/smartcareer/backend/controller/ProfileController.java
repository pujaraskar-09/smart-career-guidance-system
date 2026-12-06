package com.smartcareer.backend.controller;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.smartcareer.backend.dto.ProfileUpdateRequest;
import com.smartcareer.backend.dto.SkillDto;
import com.smartcareer.backend.dto.StudentProfileResponse;
import com.smartcareer.backend.entity.Skill;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.entity.StudentSkill;
import com.smartcareer.backend.repository.SkillRepository;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.repository.StudentSkillRepository;
import com.smartcareer.backend.security.JwtService;
import com.smartcareer.backend.service.EmailService;
import com.smartcareer.backend.service.TokenSecurityService;
import com.smartcareer.backend.util.PhoneUtils;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    @Value("${app.frontend.url:http://localhost:5175}")
    private String appFrontendUrl;

    private final StudentRepository studentRepository;
    private final StudentSkillRepository studentSkillRepository;
    private final SkillRepository skillRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final TokenSecurityService tokenSecurityService;

    public ProfileController(
            StudentRepository studentRepository,
            StudentSkillRepository studentSkillRepository,
            SkillRepository skillRepository,
            JwtService jwtService,
            PasswordEncoder passwordEncoder,
            EmailService emailService,
            TokenSecurityService tokenSecurityService) {
        this.studentRepository = studentRepository;
        this.studentSkillRepository = studentSkillRepository;
        this.skillRepository = skillRepository;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.tokenSecurityService = tokenSecurityService;
    }

    private boolean isAuthorized(Long studentId, String authHeader) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            return true;
        }

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return false;
        }

        try {
            String token = authHeader.substring(7);
            Long tokenStudentId = jwtService.extractStudentId(token);
            if (tokenStudentId != null && tokenStudentId.equals(studentId)) {
                return true;
            }

            String identifier = jwtService.extractIdentifier(token);
            if (identifier != null && !identifier.isBlank()) {
                Optional<Student> studentOpt = studentRepository.findById(studentId);
                if (studentOpt.isPresent()) {
                    Student s = studentOpt.get();
                    if (identifier.equalsIgnoreCase(s.getEmail()) || identifier.equals(s.getPhone())) {
                        return true;
                    }
                }
            }
        } catch (Exception e) {
            return false;
        }

        return false;
    }

    private List<SkillDto> getStudentSkillDtos(Long studentId) {
        return studentSkillRepository.findByStudentId(studentId).stream()
                .map(ss -> new SkillDto(
                        ss.getId(),
                        ss.getSkill().getName(),
                        ss.getSkill().getCategory(),
                        ss.getLevel()
                ))
                .collect(Collectors.toList());
    }

    // Get profile by ID
    @GetMapping("/{studentId}")
    public ResponseEntity<?> getProfile(
            @PathVariable Long studentId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!isAuthorized(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only access your own profile."));
        }

        return studentRepository.findById(studentId)
                .map(student -> {
                    List<SkillDto> skills = getStudentSkillDtos(studentId);
                    return ResponseEntity.ok(new StudentProfileResponse(student, skills));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Update profile
    @PutMapping("/{studentId}")
    @Transactional
    public ResponseEntity<?> updateProfile(
            @PathVariable Long studentId,
            @RequestBody ProfileUpdateRequest request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!isAuthorized(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only update your own profile."));
        }

        if (request.getDateOfBirth() != null) {
            if (request.getDateOfBirth().isAfter(java.time.LocalDate.now())) {
                return ResponseEntity.badRequest().body(Map.of("message", "Date of birth cannot be in the future."));
            }
            if (request.getDateOfBirth().isBefore(java.time.LocalDate.of(1900, 1, 1))) {
                return ResponseEntity.badRequest().body(Map.of("message", "Date of birth year must be after 1900."));
            }
        }

        // Validate mandatory fields
        if (request.getName() == null || request.getName().trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Full Name is required."));
        }

        String reqDegree = request.getDegree() != null ? request.getDegree() : request.getEducation();
        if (reqDegree == null || reqDegree.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Highest Education / Degree is required."));
        }

        if (request.getBranch() == null || request.getBranch().trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Branch / Major is required."));
        }

        if (request.getCollege() == null || request.getCollege().trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "College / Institution Name is required."));
        }

        String reqRole = (request.getTargetRole() != null && !request.getTargetRole().trim().isBlank())
                ? request.getTargetRole().trim()
                : (request.getCareerGoal() != null ? request.getCareerGoal().trim() : "");
        if (reqRole.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Target Job Role or Career Goal is required."));
        }

        return studentRepository.findById(studentId)
                .map(student -> {
                    student.setName(request.getName().trim());

                    // Personal Information fields
                    if (request.getProfilePhoto() != null) {
                        student.setProfilePhoto(request.getProfilePhoto().trim());
                    }
                    if (request.getDateOfBirth() != null) {
                        student.setDateOfBirth(request.getDateOfBirth());
                    }
                    if (request.getGender() != null) {
                        student.setGender(request.getGender().trim());
                    }
                    if (request.getCity() != null) {
                        student.setCity(request.getCity().trim());
                    }

                    // Contact Information fields (Email Address)
                    if (request.getEmail() != null) {
                        String rawEmail = request.getEmail().trim().toLowerCase();
                        if (!rawEmail.isEmpty()) {
                            if (!rawEmail.matches("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {
                                return ResponseEntity.badRequest().body(Map.of("message", "Please enter a valid email address."));
                            }
                            Optional<Student> existingWithEmail = studentRepository.findByEmail(rawEmail);
                            if (existingWithEmail.isPresent() && !existingWithEmail.get().getId().equals(student.getId())) {
                                return ResponseEntity.badRequest().body(Map.of("message", "This email address is already registered."));
                            }
                            student.setEmail(rawEmail);
                            student.setEmailVerified(true);
                        }
                    }

                    // Contact Information fields (Phone Number)
                    if (request.getPhone() != null) {
                        String rawPhone = request.getPhone().trim();
                        if (rawPhone.isEmpty()) {
                            student.setPhone(null);
                            student.setPhoneVerified(false);
                        } else {
                            String normalizedPhone = PhoneUtils.normalizePhone(rawPhone);
                            String raw10 = PhoneUtils.extract10Digits(rawPhone);
                            if (normalizedPhone == null || raw10 == null || raw10.length() < 10) {
                                return ResponseEntity.badRequest().body(Map.of("message", "Please enter a valid 10-digit mobile number."));
                            }
                            Optional<Student> existingStudent = studentRepository.findByPhoneAnyFormat(normalizedPhone, raw10);
                            if (existingStudent.isPresent() && !existingStudent.get().getId().equals(student.getId())) {
                                return ResponseEntity.badRequest().body(Map.of("message", "This phone number is already associated with another account."));
                            }
                            student.setPhone(normalizedPhone);
                            student.setPhoneVerified(true);
                        }
                    }

                    // Academic Information fields
                    if (request.getDegree() != null) {
                        student.setDegree(request.getDegree().trim());
                    }
                    if (request.getEducation() != null) {
                        student.setEducation(request.getEducation().trim());
                    } else if (request.getDegree() != null) {
                        student.setEducation(request.getDegree().trim());
                    }

                    if (request.getBranch() != null) {
                        student.setBranch(request.getBranch().trim());
                    }
                    if (request.getSpecialization() != null) {
                        student.setSpecialization(request.getSpecialization().trim());
                    }
                    if (request.getCollege() != null) {
                        student.setCollege(request.getCollege().trim());
                    }
                    if (request.getUniversity() != null) {
                        student.setUniversity(request.getUniversity().trim());
                    }
                    if (request.getCurrentYear() != null) {
                        student.setCurrentYear(request.getCurrentYear().trim());
                    }
                    if (request.getGraduationYear() != null) {
                        student.setGraduationYear(request.getGraduationYear().trim());
                    }
                    if (request.getCgpa() != null) {
                        student.setCgpa(request.getCgpa().trim());
                    }
                    if (request.getPercentage() != null) {
                        student.setPercentage(request.getPercentage().trim());
                    }

                    // Career / Skills Information fields
                    if (request.getCareerGoal() != null) {
                        student.setCareerGoal(request.getCareerGoal().trim());
                    }
                    if (request.getCareerInterests() != null) {
                        student.setCareerInterests(request.getCareerInterests().trim());
                    }
                    if (request.getTargetRole() != null) {
                        student.setTargetRole(request.getTargetRole().trim());
                    }
                    if (request.getCareerLevel() != null) {
                        student.setCareerLevel(request.getCareerLevel().trim());
                    }
                    if (request.getWorkType() != null) {
                        student.setWorkType(request.getWorkType().trim());
                    }
                    if (request.getInterests() != null) {
                        student.setInterests(request.getInterests().trim());
                    }

                    // Professional Information fields
                    if (request.getProfessionalSummary() != null) {
                        student.setProfessionalSummary(request.getProfessionalSummary().trim());
                    }
                    if (request.getExperienceLevel() != null) {
                        student.setExperienceLevel(request.getExperienceLevel().trim());
                    }
                    if (request.getInternshipExperience() != null) {
                        student.setInternshipExperience(request.getInternshipExperience().trim());
                    }
                    if (request.getCertifications() != null) {
                        student.setCertifications(request.getCertifications().trim());
                    }
                    if (request.getProjects() != null) {
                        student.setProjects(request.getProjects().trim());
                    }

                    // Synchronize skills if skillsList provided
                    if (request.getSkillsList() != null) {
                        studentSkillRepository.deleteByStudentId(studentId);

                        List<String> skillNames = new ArrayList<>();
                        for (SkillDto dto : request.getSkillsList()) {
                            if (dto.getName() == null || dto.getName().isBlank()) continue;
                            String sName = dto.getName().trim();
                            skillNames.add(sName);

                            String sCategory = (dto.getCategory() != null && !dto.getCategory().isBlank())
                                    ? dto.getCategory().trim().toUpperCase()
                                    : "TECHNICAL";

                            Skill skill = skillRepository.findByNameIgnoreCase(sName)
                                    .orElseGet(() -> skillRepository.save(new Skill(sName, sCategory)));

                            StudentSkill ss = new StudentSkill();
                            ss.setStudent(student);
                            ss.setSkill(skill);
                            ss.setLevel(dto.getLevel() != null && !dto.getLevel().isBlank()
                                    ? dto.getLevel().trim()
                                    : "Beginner");

                            studentSkillRepository.save(ss);
                        }

                        student.setSkills(String.join(", ", skillNames));
                    } else if (request.getSkills() != null) {
                        student.setSkills(request.getSkills().trim());
                    }

                    Student updated = studentRepository.save(student);
                    List<SkillDto> skills = getStudentSkillDtos(studentId);

                    return ResponseEntity.ok(new StudentProfileResponse(updated, skills));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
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

    private String maskEmail(String email) {
        if (email == null || !email.contains("@")) return "****";
        int at = email.indexOf('@');
        if (at <= 2) return "***" + email.substring(at);
        return email.substring(0, 2) + "***" + email.substring(at);
    }

    private String resolveFrontendBaseUrl(HttpServletRequest request) {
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
        if (appFrontendUrl != null && !appFrontendUrl.isBlank()) {
            return appFrontendUrl.replaceAll("/+$", "");
        }
        return "http://localhost:5175";
    }

    // =========================================================================
    // PASSWORD CHANGE WITH EMAIL VERIFICATION FLOW
    // =========================================================================

    @PostMapping("/change-password/request")
    public ResponseEntity<?> requestPasswordChange(
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            HttpServletRequest httpRequest) {
        try {
            Student student = getAuthenticatedStudent(authHeader);

            if (student.getEmail() == null || student.getEmail().isBlank()) {
                return ResponseEntity.badRequest().body(Map.of(
                        "message", "A registered email address is required to change your password. Please link an email to your account first."
                ));
            }

            String currentPassword = body.get("currentPassword");
            String newPassword = body.get("newPassword");
            String confirmPassword = body.get("confirmPassword");

            if (currentPassword == null || currentPassword.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Current password is required."));
            }

            // 1. Verify Current Password against stored BCrypt hash
            if (!passwordEncoder.matches(currentPassword, student.getPassword())) {
                return ResponseEntity.badRequest().body(Map.of("message", "Current password is incorrect."));
            }

            // 2. Validate New Password strength & completeness
            if (newPassword == null || newPassword.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("message", "New password is required."));
            }
            if (newPassword.length() < 8) {
                return ResponseEntity.badRequest().body(Map.of("message", "New password must be at least 8 characters long."));
            }
            if (!newPassword.matches(".*[A-Z].*")) {
                return ResponseEntity.badRequest().body(Map.of("message", "New password must contain at least one uppercase letter."));
            }
            if (!newPassword.matches(".*[a-z].*")) {
                return ResponseEntity.badRequest().body(Map.of("message", "New password must contain at least one lowercase letter."));
            }
            if (!newPassword.matches(".*[0-9].*")) {
                return ResponseEntity.badRequest().body(Map.of("message", "New password must contain at least one number."));
            }
            if (!newPassword.matches(".*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>/?].*")) {
                return ResponseEntity.badRequest().body(Map.of("message", "New password must contain at least one special character."));
            }

            // 3. Rejects if New Password == Current Password
            if (passwordEncoder.matches(newPassword, student.getPassword())) {
                return ResponseEntity.badRequest().body(Map.of("message", "Your new password must be different from your current password."));
            }

            // 4. Validate Confirm Password match
            if (!newPassword.equals(confirmPassword)) {
                return ResponseEntity.badRequest().body(Map.of("message", "Passwords do not match."));
            }

            // 5. Check email service configuration
            if (!emailService.isConfigured()) {
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                        "message", "Email provider configuration required: please configure MAIL_HOST, MAIL_PORT, MAIL_USERNAME, and MAIL_PASSWORD.",
                        "error", "EMAIL_PROVIDER_NOT_CONFIGURED"
                ));
            }

            // 6. Generate BCrypt hash for new password (NEVER plaintext) & single-use 15-min token
            String newPasswordHash = passwordEncoder.encode(newPassword);
            String rawToken = tokenSecurityService.createPasswordChangeToken(student, newPasswordHash);

            // 7. Dispatch verification email with action link (dynamically adapt to mobile/LAN or configured URL)
            String baseUrl = resolveFrontendBaseUrl(httpRequest);
            String verificationUrl = baseUrl + "/verify-password-change?token=" + rawToken;
            emailService.sendPasswordChangeVerificationEmail(student.getEmail(), student.getName(), verificationUrl);

            Map<String, Object> resp = new HashMap<>();
            resp.put("message", "Verification email sent. Please check your inbox.");
            resp.put("email", maskEmail(student.getEmail()));
            resp.put("expiresInMinutes", 15);

            return ResponseEntity.ok(resp);
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to initiate password change: " + e.getMessage()));
        }
    }

    @PostMapping("/change-password/verify")
    public ResponseEntity<?> verifyPasswordChange(@RequestBody Map<String, String> body) {
        String token = body.get("token");
        if (token == null || token.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of(
                    "status", "INVALID",
                    "message", "Invalid Password Change Link"
            ));
        }

        try {
            Student student = tokenSecurityService.consumePasswordChangeToken(token.trim());

            // Dispatch confirmation email
            if (emailService.isConfigured() && student.getEmail() != null) {
                try {
                    emailService.sendPasswordChangeSuccessEmail(student.getEmail(), student.getName());
                } catch (Exception e) {
                    // Non-blocking log
                }
            }

            return ResponseEntity.ok(Map.of(
                    "status", "SUCCESS",
                    "message", "Password Changed Successfully ✓"
            ));
        } catch (IllegalStateException e) {
            String msg = e.getMessage();
            if (msg != null && msg.contains("Already Used")) {
                return ResponseEntity.badRequest().body(Map.of(
                        "status", "ALREADY_USED",
                        "message", "Password Change Link Already Used"
                ));
            } else if (msg != null && msg.contains("Expired")) {
                return ResponseEntity.badRequest().body(Map.of(
                        "status", "EXPIRED",
                        "message", "Password Change Link Expired"
                ));
            }
            return ResponseEntity.badRequest().body(Map.of("status", "ERROR", "message", msg));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "status", "INVALID",
                    "message", "Invalid Password Change Link"
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "status", "ERROR",
                    "message", "An unexpected error occurred during password change verification."
            ));
        }
    }
}
