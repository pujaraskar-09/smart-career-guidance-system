package com.smartcareer.backend.service;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import jakarta.annotation.PostConstruct;

@Service
public class FileStorageService {

    public static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
    public static final List<String> ALLOWED_EXTENSIONS = Arrays.asList("pdf", "jpg", "jpeg", "png");
    public static final List<String> ALLOWED_MIME_TYPES = Arrays.asList(
            "application/pdf",
            "image/jpeg",
            "image/jpg",
            "image/png"
    );

    @Value("${app.file-storage.directory:uploads}")
    private String uploadDirProperty;

    private Path baseUploadLocation;

    @PostConstruct
    public void init() {
        this.baseUploadLocation = Paths.get(uploadDirProperty).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.baseUploadLocation.resolve("certifications"));
            Files.createDirectories(this.baseUploadLocation.resolve("projects"));
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directories at: " + this.baseUploadLocation, e);
        }
    }

    public void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("No file provided or file is empty.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File size must be 5 MB or less.");
        }

        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "");
        if (originalFilename.contains("..") || originalFilename.contains("/") || originalFilename.contains("\\")) {
            throw new IllegalArgumentException("Filename contains invalid path characters.");
        }

        String extension = getFileExtension(originalFilename).toLowerCase();
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException("Only PDF, JPG, JPEG and PNG files are allowed.");
        }

        String contentType = file.getContentType();
        if (contentType != null && !contentType.isBlank()) {
            String cleanType = contentType.toLowerCase().split(";")[0].trim();
            if (!ALLOWED_MIME_TYPES.contains(cleanType)) {
                throw new IllegalArgumentException("Only PDF, JPG, JPEG and PNG files are allowed.");
            }
        }
    }

    public String storeFile(MultipartFile file, String subDirectory) {
        validateFile(file);

        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "");
        String extension = getFileExtension(originalFilename).toLowerCase();
        String safeStoredFilename = UUID.randomUUID().toString() + "." + extension;

        try {
            Path targetFolder = this.baseUploadLocation.resolve(subDirectory).normalize();
            if (!targetFolder.startsWith(this.baseUploadLocation)) {
                throw new SecurityException("Cannot store file outside current storage directory.");
            }
            Files.createDirectories(targetFolder);

            Path targetPath = targetFolder.resolve(safeStoredFilename).normalize();
            if (!targetPath.startsWith(this.baseUploadLocation)) {
                throw new SecurityException("Cannot store file outside current storage directory.");
            }

            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, targetPath, StandardCopyOption.REPLACE_EXISTING);
            }

            return subDirectory + "/" + safeStoredFilename;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file on disk: " + e.getMessage(), e);
        }
    }

    public Resource loadFileAsResource(String relativePath) {
        try {
            if (relativePath == null || relativePath.isBlank()) {
                throw new IllegalArgumentException("File path cannot be empty.");
            }
            Path resolved = this.baseUploadLocation.resolve(relativePath).normalize();
            if (!resolved.startsWith(this.baseUploadLocation)) {
                throw new SecurityException("Cannot access file outside upload directory.");
            }

            Resource resource = new UrlResource(resolved.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            } else {
                throw new RuntimeException("File not found or not readable: " + relativePath);
            }
        } catch (MalformedURLException e) {
            throw new RuntimeException("File path is invalid: " + relativePath, e);
        }
    }

    public boolean deleteFile(String relativePath) {
        if (relativePath == null || relativePath.isBlank()) {
            return false;
        }
        try {
            Path resolved = this.baseUploadLocation.resolve(relativePath).normalize();
            if (!resolved.startsWith(this.baseUploadLocation)) {
                return false;
            }
            return Files.deleteIfExists(resolved);
        } catch (Exception e) {
            return false;
        }
    }

    private String getFileExtension(String filename) {
        if (filename == null) return "";
        int dotIndex = filename.lastIndexOf('.');
        return (dotIndex == -1) ? "" : filename.substring(dotIndex + 1);
    }
}
