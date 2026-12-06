package com.smartcareer.backend.dto;

import java.time.LocalDateTime;
import com.smartcareer.backend.entity.StudentProject;

public class ProjectResponseDto {
    private Long id;
    private Long studentId;
    private String projectName;
    private String description;
    private String technologies;
    private String projectLink;
    private String fileName;
    private String fileType;
    private Long fileSize;
    private String fileSizeFormatted;
    private boolean hasFile;
    private String fileDownloadUrl;
    private String fileViewUrl;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public ProjectResponseDto() {
    }

    public ProjectResponseDto(StudentProject proj) {
        this.id = proj.getId();
        this.studentId = proj.getStudent().getId();
        this.projectName = proj.getProjectName();
        this.description = proj.getDescription();
        this.technologies = proj.getTechnologies();
        this.projectLink = proj.getProjectLink();
        this.fileName = proj.getFileName();
        this.fileType = proj.getFileType();
        this.fileSize = proj.getFileSize();
        this.hasFile = proj.getFilePath() != null && !proj.getFilePath().isBlank();
        if (this.hasFile) {
            this.fileDownloadUrl = "/api/profile/projects/" + proj.getId() + "/file?download=true";
            this.fileViewUrl = "/api/profile/projects/" + proj.getId() + "/file";
            this.fileSizeFormatted = formatFileSize(proj.getFileSize());
        }
        this.createdAt = proj.getCreatedAt();
        this.updatedAt = proj.getUpdatedAt();
    }

    private String formatFileSize(Long bytes) {
        if (bytes == null || bytes <= 0) return "0 B";
        if (bytes < 1024) return bytes + " B";
        int exp = (int) (Math.log(bytes) / Math.log(1024));
        String pre = "KMGTPE".charAt(exp - 1) + "";
        return String.format("%.1f %sB", bytes / Math.pow(1024, exp), pre);
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getProjectName() {
        return projectName;
    }

    public void setProjectName(String projectName) {
        this.projectName = projectName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getTechnologies() {
        return technologies;
    }

    public void setTechnologies(String technologies) {
        this.technologies = technologies;
    }

    public String getProjectLink() {
        return projectLink;
    }

    public void setProjectLink(String projectLink) {
        this.projectLink = projectLink;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getFileType() {
        return fileType;
    }

    public void setFileType(String fileType) {
        this.fileType = fileType;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }

    public String getFileSizeFormatted() {
        return fileSizeFormatted;
    }

    public void setFileSizeFormatted(String fileSizeFormatted) {
        this.fileSizeFormatted = fileSizeFormatted;
    }

    public boolean isHasFile() {
        return hasFile;
    }

    public void setHasFile(boolean hasFile) {
        this.hasFile = hasFile;
    }

    public String getFileDownloadUrl() {
        return fileDownloadUrl;
    }

    public void setFileDownloadUrl(String fileDownloadUrl) {
        this.fileDownloadUrl = fileDownloadUrl;
    }

    public String getFileViewUrl() {
        return fileViewUrl;
    }

    public void setFileViewUrl(String fileViewUrl) {
        this.fileViewUrl = fileViewUrl;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
