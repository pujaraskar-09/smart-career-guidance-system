package com.smartcareer.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.smartcareer.backend.dto.account.SecurityOverviewResponse;
import com.smartcareer.backend.entity.Role;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.security.JwtService;

class AccountSecurityServiceTest {

    private StudentRepository studentRepository;
    private OtpService otpService;
    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private AccountSecurityService accountSecurityService;

    private Student testStudent;
    private String encodedCurrentPassword;

    @BeforeEach
    void setUp() {
        studentRepository = mock(StudentRepository.class);
        otpService = mock(OtpService.class);
        passwordEncoder = new BCryptPasswordEncoder();
        jwtService = mock(JwtService.class);

        accountSecurityService = new AccountSecurityService(
                studentRepository,
                otpService,
                passwordEncoder,
                jwtService
        );

        encodedCurrentPassword = passwordEncoder.encode("CurrentPass123!");

        testStudent = new Student();
        testStudent.setId(10L);
        testStudent.setName("Alice Security");
        testStudent.setEmail("alice@careerguide.org");
        testStudent.setPhone("+91 9876543210");
        testStudent.setPassword(encodedCurrentPassword);
        testStudent.setRole(Role.STUDENT);
    }

    @Test
    @DisplayName("getSecurityOverview accurately reports secured account state")
    void testGetSecurityOverview() {
        SecurityOverviewResponse overview = accountSecurityService.getSecurityOverview(testStudent);
        assertNotNull(overview);
        assertEquals("alice@careerguide.org", overview.getEmail());
        assertEquals("+91 9876543210", overview.getPhone());
        assertTrue(overview.isAccountSecured());
        assertTrue(overview.isHasPassword());
        assertTrue(overview.getSecurityStatus().contains("secured"));
    }

    @Test
    @DisplayName("requestEmailChange validates email format and uniqueness")
    void testRequestEmailChange_Validation() {
        // Rejects blank
        assertThrows(IllegalArgumentException.class, () ->
                accountSecurityService.requestEmailChange(testStudent, ""));

        // Rejects invalid format
        assertThrows(IllegalArgumentException.class, () ->
                accountSecurityService.requestEmailChange(testStudent, "invalid-email"));

        // Rejects identical to current email
        assertThrows(IllegalArgumentException.class, () ->
                accountSecurityService.requestEmailChange(testStudent, "alice@careerguide.org"));

        // Rejects if email already taken by another student
        Student otherStudent = new Student();
        otherStudent.setId(20L);
        otherStudent.setEmail("taken@careerguide.org");
        when(studentRepository.findByEmail("taken@careerguide.org")).thenReturn(Optional.of(otherStudent));

        assertThrows(IllegalArgumentException.class, () ->
                accountSecurityService.requestEmailChange(testStudent, "taken@careerguide.org"));

        // Success flow
        when(studentRepository.findByEmail("newalice@careerguide.org")).thenReturn(Optional.empty());
        Map<String, Object> resp = accountSecurityService.requestEmailChange(testStudent, "newalice@careerguide.org");
        assertNotNull(resp);
        verify(otpService).generateAndSendOtp(eq(testStudent), eq("CHANGE_EMAIL"), eq("newalice@careerguide.org"), eq("EMAIL"));
    }

    @Test
    @DisplayName("changePassword enforces current password check, 8 chars, and BCrypt encoding")
    void testChangePassword_ValidationAndSuccess() {
        // 1. Rejects wrong current password
        assertThrows(IllegalArgumentException.class, () ->
                accountSecurityService.changePassword(testStudent, "WrongPassword123!", "NewPass123!@", "NewPass123!@"));

        // 2. Rejects password under 8 characters
        assertThrows(IllegalArgumentException.class, () ->
                accountSecurityService.changePassword(testStudent, "CurrentPass123!", "Short1!", "Short1!"));

        // 3. Rejects confirmation mismatch
        assertThrows(IllegalArgumentException.class, () ->
                accountSecurityService.changePassword(testStudent, "CurrentPass123!", "NewPass123!@", "Different123!@"));

        // 4. Rejects identical to current password
        assertThrows(IllegalArgumentException.class, () ->
                accountSecurityService.changePassword(testStudent, "CurrentPass123!", "CurrentPass123!", "CurrentPass123!"));

        // 5. Success flow
        Map<String, Object> resp = accountSecurityService.changePassword(
                testStudent, "CurrentPass123!", "NewStrongPass123!@", "NewStrongPass123!@");
        assertNotNull(resp);
        assertTrue(resp.containsKey("message"));
        verify(studentRepository).save(testStudent);
        assertTrue(passwordEncoder.matches("NewStrongPass123!@", testStudent.getPassword()), "New password must be BCrypt hashed and match");
    }
}
