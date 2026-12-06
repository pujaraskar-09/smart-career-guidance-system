package com.smartcareer.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.smartcareer.backend.dto.AdminRegisterRequest;
import com.smartcareer.backend.dto.LoginRequest;
import com.smartcareer.backend.dto.RegisterRequest;
import com.smartcareer.backend.entity.Role;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.util.PhoneUtils;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.registration-code:ADMIN-2026}")
    private String adminRegistrationCode;

    public StudentService(StudentRepository studentRepository,
                          PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // =========================
    // STUDENT REGISTRATION
    // =========================

    public Student registerStudent(RegisterRequest request) {

        // Email OR phone is required
        if ((request.getEmail() == null || request.getEmail().isBlank())
                && (request.getPhone() == null || request.getPhone().isBlank())) {

            throw new RuntimeException("Email or phone number is required");
        }

        // Minimum password length
        if (request.getPassword() == null || request.getPassword().length() < 8) {
            throw new RuntimeException("Password must be at least 8 characters");
        }

        // Check password confirmation
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Passwords do not match");
        }

        // Check duplicate email
        if (request.getEmail() != null
                && !request.getEmail().isBlank()
                && studentRepository.existsByEmail(request.getEmail())) {

            throw new RuntimeException("Email is already registered");
        }

        // Check duplicate phone
        if (request.getPhone() != null
                && !request.getPhone().isBlank()
                && studentRepository.existsByPhone(request.getPhone())) {

            throw new RuntimeException("Phone number is already registered");
        }

        Student student = new Student();

        student.setName(request.getName());

        student.setEmail(
                request.getEmail() == null || request.getEmail().isBlank()
                        ? null
                        : request.getEmail()
        );

        student.setPhone(
                request.getPhone() == null || request.getPhone().isBlank()
                        ? null
                        : request.getPhone()
        );

        // Never save the original password
        student.setPassword(
                passwordEncoder.encode(request.getPassword())
        );

        // Role must ALWAYS be STUDENT
        student.setRole(Role.STUDENT);

        return studentRepository.save(student);
    }


    // =========================
    // STUDENT LOGIN
    // =========================

    public Student loginStudent(LoginRequest request) {

        String identifier = request.getIdentifier().trim();

        Student student;

        // Login using email
        if (identifier.contains("@")) {

            student = studentRepository.findByEmail(identifier)
                    .orElseThrow(() ->
                            new RuntimeException(
                                     "Invalid email or password"
                            )
                    );

        } 
        // Login using phone
        else {
            String rawPhone = identifier.trim();
            String normalizedPhone = PhoneUtils.normalizePhone(rawPhone);
            String raw10 = PhoneUtils.extract10Digits(rawPhone);
            student = studentRepository.findByPhoneAnyFormat(normalizedPhone, raw10)
                    .orElseThrow(() ->
                            new RuntimeException(
                                     "Invalid phone or password"
                            )
                    );
        }

        // Compare entered password with BCrypt password
        if (!passwordEncoder.matches(
                request.getPassword(),
                student.getPassword())) {

            throw new RuntimeException(
                    "Invalid email or password"
            );
        }

        // Only allow accounts whose role is STUDENT
        if (student.getRole() != Role.STUDENT) {
            throw new RuntimeException(
                    "Invalid email or password"
            );
        }

        // Prevent login if account requires phone verification and has not been verified
        if (Boolean.FALSE.equals(student.getPhoneVerified())) {
            throw new RuntimeException("Your phone number is not verified. Please complete verification.");
        }

        // Note: Email verification is not account activation. Unverified students are permitted to log in
        // while student.emailVerified remains false in the database until they verify their email link.

        return student;
    }

    // =========================
    // ADMIN REGISTRATION
    // =========================

    public Student registerAdmin(AdminRegisterRequest request) {

        // Validate admin registration code
        if (request.getAdminCode() == null
                || !adminRegistrationCode.trim().equals(request.getAdminCode().trim())) {
            throw new RuntimeException("Invalid admin registration code");
        }

        if (request.getName() == null || request.getName().trim().isBlank()) {
            throw new RuntimeException("Name is required");
        }

        if (request.getEmail() == null || request.getEmail().trim().isBlank()) {
            throw new RuntimeException("Email is required");
        }

        // Check password confirmation
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Passwords do not match");
        }

        // Minimum password length
        if (request.getPassword().length() < 8) {
            throw new RuntimeException("Password must be at least 8 characters");
        }

        String email = request.getEmail().trim().toLowerCase();

        // Check duplicate email
        if (studentRepository.existsByEmail(email)) {
            throw new RuntimeException("Email is already registered");
        }

        Student admin = new Student();
        admin.setName(request.getName().trim());
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(request.getPassword()));
        admin.setRole(Role.ADMIN);

        return studentRepository.save(admin);
    }

    // =========================
    // ADMIN LOGIN
    // =========================

    public Student loginAdmin(LoginRequest request) {

        String identifier = request.getIdentifier() != null
                ? request.getIdentifier().trim()
                : "";

        if (identifier.isBlank()) {
            throw new RuntimeException("Invalid email or password");
        }

        final String searchKey = identifier.toLowerCase();
        Student admin = studentRepository.findByEmail(searchKey)
                .or(() -> studentRepository.findByUsernameIgnoreCase(identifier).filter(s -> s.getRole() == Role.ADMIN))
                .or(() -> studentRepository.findByNameIgnoreCase(identifier).filter(s -> s.getRole() == Role.ADMIN && (s.getUsername() == null || s.getUsername().isBlank())))
                .orElseThrow(() ->
                        new RuntimeException("Invalid email or password")
                );

        // Only allow role ADMIN
        if (admin.getRole() != Role.ADMIN) {
            throw new RuntimeException("Invalid email or password");
        }

        // Compare entered password with BCrypt password
        if (!passwordEncoder.matches(request.getPassword(), admin.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        if (Boolean.FALSE.equals(admin.getEmailVerified())) {
            throw new RuntimeException("Your email is not verified. Please complete verification.");
        }

        return admin;
    }
}