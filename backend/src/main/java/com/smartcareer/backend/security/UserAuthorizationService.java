package com.smartcareer.backend.security;

import java.util.Optional;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.StudentRepository;

@Service
public class UserAuthorizationService {

    private final JwtService jwtService;
    private final StudentRepository studentRepository;

    public UserAuthorizationService(JwtService jwtService, StudentRepository studentRepository) {
        this.jwtService = jwtService;
        this.studentRepository = studentRepository;
    }

    /**
     * Checks if the currently authenticated user in SecurityContext has ROLE_ADMIN.
     */
    public boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equalsIgnoreCase(a.getAuthority()));
    }

    /**
     * Extracts authenticated user ID from Bearer token in Authorization header.
     */
    public Long getAuthenticatedUserId(String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            try {
                String token = authHeader.substring(7).trim();
                return jwtService.extractStudentId(token);
            } catch (Exception ignored) {
            }
        }
        return null;
    }

    /**
     * Verifies that the request caller is either an administrator or the owner of the target student record.
     */
    public boolean isOwnerOrAdmin(Long targetStudentId, String authHeader) {
        if (isAdmin()) {
            return true;
        }

        if (targetStudentId == null) {
            return false;
        }

        // 1. Check studentId claim in Bearer token
        Long tokenStudentId = getAuthenticatedUserId(authHeader);
        if (tokenStudentId != null && tokenStudentId.equals(targetStudentId)) {
            return true;
        }

        // 2. Check token subject identifier (email / phone / username)
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            try {
                String token = authHeader.substring(7).trim();
                String identifier = jwtService.extractIdentifier(token);
                if (identifier != null && !identifier.isBlank()) {
                    Optional<Student> studentOpt = studentRepository.findById(targetStudentId);
                    if (studentOpt.isPresent()) {
                        Student s = studentOpt.get();
                        if (identifier.equalsIgnoreCase(s.getEmail())
                                || identifier.equals(s.getPhone())
                                || identifier.equalsIgnoreCase(s.getUsername())) {
                            return true;
                        }
                    }
                }
            } catch (Exception ignored) {
            }
        }

        // 3. Fallback check from SecurityContextHolder principal name
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && auth.getName() != null) {
            String principalName = auth.getName();
            Optional<Student> studentOpt = studentRepository.findById(targetStudentId);
            if (studentOpt.isPresent()) {
                Student s = studentOpt.get();
                if (principalName.equalsIgnoreCase(s.getEmail())
                        || principalName.equals(s.getPhone())
                        || principalName.equalsIgnoreCase(s.getUsername())) {
                    return true;
                }
            }
        }

        return false;
    }
}
