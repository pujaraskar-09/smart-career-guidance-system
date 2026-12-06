package com.smartcareer.backend.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.smartcareer.backend.dto.CertificationResponseDto;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.entity.StudentCertification;
import com.smartcareer.backend.repository.StudentCertificationRepository;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.security.JwtService;
import com.smartcareer.backend.service.FileStorageService;

@RestController
@RequestMapping("/api/profile/certifications")
public class CertificationController {

    private final StudentCertificationRepository certificationRepository;
    private final StudentRepository studentRepository;
    private final FileStorageService fileStorageService;
    private final JwtService jwtService;

    public CertificationController(
            StudentCertificationRepository certificationRepository,
            StudentRepository studentRepository,
            FileStorageService fileStorageService,
            JwtService jwtService) {
        this.certificationRepository = certificationRepository;
        this.studentRepository = studentRepository;
        this.fileStorageService = fileStorageService;
        this.jwtService = jwtService;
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

    @GetMapping("/{studentId}")
    public ResponseEntity<?> getCertifications(
            @PathVariable Long studentId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!isAuthorized(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only view your own certifications."));
        }

        List<CertificationResponseDto> dtos = certificationRepository
                .findByStudentIdOrderByCreatedAtDesc(studentId).stream()
                .map(CertificationResponseDto::new)
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }

    private boolean isValidUrl(String url) {
        if (url == null || url.isBlank()) {
            return false;
        }
        try {
            java.net.URI uri = new java.net.URI(url.trim());
            String scheme = uri.getScheme();
            if (scheme == null || (!scheme.equalsIgnoreCase("http") && !scheme.equalsIgnoreCase("https"))) {
                return false;
            }
            if (uri.getHost() == null || uri.getHost().isBlank()) {
                return false;
            }
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @PostMapping("/{studentId}")
    public ResponseEntity<?> addCertification(
            @PathVariable Long studentId,
            @RequestParam("certificationName") String certificationName,
            @RequestParam("issuingOrganization") String issuingOrganization,
            @RequestParam(value = "issueDate", required = false) String issueDateStr,
            @RequestParam(value = "credentialId", required = false) String credentialId,
            @RequestParam(value = "credentialLink", required = false) String credentialLink,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!isAuthorized(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only add certifications to your own profile."));
        }

        if (certificationName == null || certificationName.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Certification name is required."));
        }

        if (issuingOrganization == null || issuingOrganization.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Issuing organization is required."));
        }

        if (credentialId == null || credentialId.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Credential ID is required."));
        }

        if (credentialLink == null || credentialLink.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Verification URL is required."));
        }

        if (!isValidUrl(credentialLink.trim())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Please enter a valid verification URL (must start with http:// or https://)."));
        }

        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        LocalDate issueDate = null;
        if (issueDateStr != null && !issueDateStr.trim().isBlank()) {
            try {
                issueDate = LocalDate.parse(issueDateStr.trim());
            } catch (Exception e) {
                return ResponseEntity.badRequest().body(Map.of("message", "Invalid issue date format. Use YYYY-MM-DD."));
            }
        }

        StudentCertification cert = new StudentCertification();
        cert.setStudent(studentOpt.get());
        cert.setCertificationName(certificationName.trim());
        cert.setIssuingOrganization(issuingOrganization.trim());
        cert.setIssueDate(issueDate);
        cert.setCredentialId(credentialId.trim());
        cert.setCredentialLink(credentialLink.trim());

        if (file != null && !file.isEmpty()) {
            try {
                String storedPath = fileStorageService.storeFile(file, "certifications");
                cert.setFileName(file.getOriginalFilename());
                cert.setFileType(file.getContentType());
                cert.setFilePath(storedPath);
                cert.setFileSize(file.getSize());
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
            } catch (Exception e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("message", "Failed to store certificate file: " + e.getMessage()));
            }
        }

        StudentCertification saved = certificationRepository.save(cert);
        return ResponseEntity.status(HttpStatus.CREATED).body(new CertificationResponseDto(saved));
    }

    @PutMapping("/{certificationId}")
    public ResponseEntity<?> updateCertification(
            @PathVariable Long certificationId,
            @RequestParam("certificationName") String certificationName,
            @RequestParam("issuingOrganization") String issuingOrganization,
            @RequestParam(value = "issueDate", required = false) String issueDateStr,
            @RequestParam(value = "credentialId", required = false) String credentialId,
            @RequestParam(value = "credentialLink", required = false) String credentialLink,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        Optional<StudentCertification> certOpt = certificationRepository.findById(certificationId);
        if (certOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Certification not found."));
        }

        StudentCertification cert = certOpt.get();
        if (!isAuthorized(cert.getStudent().getId(), authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only edit your own certification."));
        }

        if (certificationName == null || certificationName.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Certification name is required."));
        }
        if (issuingOrganization == null || issuingOrganization.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Issuing organization is required."));
        }
        if (credentialId == null || credentialId.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Credential ID is required."));
        }
        if (credentialLink == null || credentialLink.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Verification URL is required."));
        }
        if (!isValidUrl(credentialLink.trim())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Please enter a valid verification URL (must start with http:// or https://)."));
        }

        LocalDate issueDate = null;
        if (issueDateStr != null && !issueDateStr.trim().isBlank()) {
            try {
                issueDate = LocalDate.parse(issueDateStr.trim());
            } catch (Exception e) {
                return ResponseEntity.badRequest().body(Map.of("message", "Invalid issue date format. Use YYYY-MM-DD."));
            }
        }

        cert.setCertificationName(certificationName.trim());
        cert.setIssuingOrganization(issuingOrganization.trim());
        cert.setIssueDate(issueDate);
        cert.setCredentialId(credentialId.trim());
        cert.setCredentialLink(credentialLink.trim());

        if (file != null && !file.isEmpty()) {
            try {
                String oldFilePath = cert.getFilePath();
                String storedPath = fileStorageService.storeFile(file, "certifications");
                cert.setFileName(file.getOriginalFilename());
                cert.setFileType(file.getContentType());
                cert.setFilePath(storedPath);
                cert.setFileSize(file.getSize());

                if (oldFilePath != null && !oldFilePath.isBlank()) {
                    fileStorageService.deleteFile(oldFilePath);
                }
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
            } catch (Exception e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("message", "Failed to update certificate file: " + e.getMessage()));
            }
        }

        StudentCertification updated = certificationRepository.save(cert);
        return ResponseEntity.ok(new CertificationResponseDto(updated));
    }

    @DeleteMapping("/{certificationId}")
    public ResponseEntity<?> deleteCertification(
            @PathVariable Long certificationId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        Optional<StudentCertification> certOpt = certificationRepository.findById(certificationId);
        if (certOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Certification not found."));
        }

        StudentCertification cert = certOpt.get();
        if (!isAuthorized(cert.getStudent().getId(), authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only delete your own certification."));
        }

        String filePath = cert.getFilePath();
        certificationRepository.delete(cert);

        if (filePath != null && !filePath.isBlank()) {
            fileStorageService.deleteFile(filePath);
        }

        return ResponseEntity.ok(Map.of("message", "Certification deleted successfully."));
    }

    @GetMapping("/{certificationId}/file")
    public ResponseEntity<?> getCertificationFile(
            @PathVariable Long certificationId,
            @RequestParam(value = "download", defaultValue = "false") boolean download,
            @RequestParam(value = "token", required = false) String tokenParam,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        String effectiveAuthHeader = authHeader;
        if ((effectiveAuthHeader == null || !effectiveAuthHeader.startsWith("Bearer ")) && tokenParam != null && !tokenParam.isBlank()) {
            effectiveAuthHeader = "Bearer " + tokenParam.trim();
        }

        Optional<StudentCertification> certOpt = certificationRepository.findById(certificationId);
        if (certOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Certification not found."));
        }

        StudentCertification cert = certOpt.get();
        if (!isAuthorized(cert.getStudent().getId(), effectiveAuthHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You cannot access this file."));
        }

        if (cert.getFilePath() == null || cert.getFilePath().isBlank()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "No certificate file uploaded for this record."));
        }

        try {
            Resource resource = fileStorageService.loadFileAsResource(cert.getFilePath());

            String contentType = cert.getFileType();
            if (contentType == null || contentType.isBlank()) {
                contentType = "application/octet-stream";
            }

            String disposition = download ? "attachment" : "inline";
            String safeDownloadFilename = cert.getFileName() != null ? cert.getFileName().replace("\"", "") : "certificate";

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, disposition + "; filename=\"" + safeDownloadFilename + "\"")
                    .body(resource);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "File could not be loaded: " + e.getMessage()));
        }
    }
}
