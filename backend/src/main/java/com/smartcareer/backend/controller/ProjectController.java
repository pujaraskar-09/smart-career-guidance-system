package com.smartcareer.backend.controller;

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

import com.smartcareer.backend.dto.ProjectResponseDto;
import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.entity.StudentProject;
import com.smartcareer.backend.repository.StudentProjectRepository;
import com.smartcareer.backend.repository.StudentRepository;
import com.smartcareer.backend.security.JwtService;
import com.smartcareer.backend.service.FileStorageService;

@RestController
@RequestMapping("/api/profile/projects")
public class ProjectController {

    private final StudentProjectRepository projectRepository;
    private final StudentRepository studentRepository;
    private final FileStorageService fileStorageService;
    private final JwtService jwtService;

    public ProjectController(
            StudentProjectRepository projectRepository,
            StudentRepository studentRepository,
            FileStorageService fileStorageService,
            JwtService jwtService) {
        this.projectRepository = projectRepository;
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
    public ResponseEntity<?> getProjects(
            @PathVariable Long studentId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!isAuthorized(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only view your own projects."));
        }

        List<ProjectResponseDto> dtos = projectRepository
                .findByStudentIdOrderByCreatedAtDesc(studentId).stream()
                .map(ProjectResponseDto::new)
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }

    @PostMapping("/{studentId}")
    public ResponseEntity<?> addProject(
            @PathVariable Long studentId,
            @RequestParam("projectName") String projectName,
            @RequestParam("description") String description,
            @RequestParam("technologies") String technologies,
            @RequestParam(value = "projectLink", required = false) String projectLink,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!isAuthorized(studentId, authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only add projects to your own profile."));
        }

        if (projectName == null || projectName.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Project name is required."));
        }

        if (description == null || description.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Project description is required."));
        }

        if (technologies == null || technologies.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Technologies / skills used are required."));
        }

        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        StudentProject proj = new StudentProject();
        proj.setStudent(studentOpt.get());
        proj.setProjectName(projectName.trim());
        proj.setDescription(description.trim());
        proj.setTechnologies(technologies.trim());
        proj.setProjectLink(projectLink != null && !projectLink.trim().isBlank() ? projectLink.trim() : null);

        if (file != null && !file.isEmpty()) {
            try {
                String storedPath = fileStorageService.storeFile(file, "projects");
                proj.setFileName(file.getOriginalFilename());
                proj.setFileType(file.getContentType());
                proj.setFilePath(storedPath);
                proj.setFileSize(file.getSize());
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
            } catch (Exception e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("message", "Failed to store project document: " + e.getMessage()));
            }
        }

        StudentProject saved = projectRepository.save(proj);
        return ResponseEntity.status(HttpStatus.CREATED).body(new ProjectResponseDto(saved));
    }

    @PutMapping("/{projectId}")
    public ResponseEntity<?> updateProject(
            @PathVariable Long projectId,
            @RequestParam("projectName") String projectName,
            @RequestParam("description") String description,
            @RequestParam("technologies") String technologies,
            @RequestParam(value = "projectLink", required = false) String projectLink,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        Optional<StudentProject> projOpt = projectRepository.findById(projectId);
        if (projOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Project not found."));
        }

        StudentProject proj = projOpt.get();
        if (!isAuthorized(proj.getStudent().getId(), authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only edit your own project."));
        }

        if (projectName == null || projectName.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Project name is required."));
        }
        if (description == null || description.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Project description is required."));
        }
        if (technologies == null || technologies.trim().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Technologies / skills used are required."));
        }

        proj.setProjectName(projectName.trim());
        proj.setDescription(description.trim());
        proj.setTechnologies(technologies.trim());
        proj.setProjectLink(projectLink != null && !projectLink.trim().isBlank() ? projectLink.trim() : null);

        if (file != null && !file.isEmpty()) {
            try {
                String oldFilePath = proj.getFilePath();
                String storedPath = fileStorageService.storeFile(file, "projects");
                proj.setFileName(file.getOriginalFilename());
                proj.setFileType(file.getContentType());
                proj.setFilePath(storedPath);
                proj.setFileSize(file.getSize());

                if (oldFilePath != null && !oldFilePath.isBlank()) {
                    fileStorageService.deleteFile(oldFilePath);
                }
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
            } catch (Exception e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("message", "Failed to update project file: " + e.getMessage()));
            }
        }

        StudentProject updated = projectRepository.save(proj);
        return ResponseEntity.ok(new ProjectResponseDto(updated));
    }

    @DeleteMapping("/{projectId}")
    public ResponseEntity<?> deleteProject(
            @PathVariable Long projectId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        Optional<StudentProject> projOpt = projectRepository.findById(projectId);
        if (projOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Project not found."));
        }

        StudentProject proj = projOpt.get();
        if (!isAuthorized(proj.getStudent().getId(), authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You can only delete your own project."));
        }

        String filePath = proj.getFilePath();
        projectRepository.delete(proj);

        if (filePath != null && !filePath.isBlank()) {
            fileStorageService.deleteFile(filePath);
        }

        return ResponseEntity.ok(Map.of("message", "Project deleted successfully."));
    }

    @GetMapping("/{projectId}/file")
    public ResponseEntity<?> getProjectFile(
            @PathVariable Long projectId,
            @RequestParam(value = "download", defaultValue = "false") boolean download,
            @RequestParam(value = "token", required = false) String tokenParam,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        String effectiveAuthHeader = authHeader;
        if ((effectiveAuthHeader == null || !effectiveAuthHeader.startsWith("Bearer ")) && tokenParam != null && !tokenParam.isBlank()) {
            effectiveAuthHeader = "Bearer " + tokenParam.trim();
        }

        Optional<StudentProject> projOpt = projectRepository.findById(projectId);
        if (projOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Project not found."));
        }

        StudentProject proj = projOpt.get();
        if (!isAuthorized(proj.getStudent().getId(), effectiveAuthHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: You cannot access this file."));
        }

        if (proj.getFilePath() == null || proj.getFilePath().isBlank()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "No project document uploaded for this record."));
        }

        try {
            Resource resource = fileStorageService.loadFileAsResource(proj.getFilePath());

            String contentType = proj.getFileType();
            if (contentType == null || contentType.isBlank()) {
                contentType = "application/octet-stream";
            }

            String disposition = download ? "attachment" : "inline";
            String safeDownloadFilename = proj.getFileName() != null ? proj.getFileName().replace("\"", "") : "project_document";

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
