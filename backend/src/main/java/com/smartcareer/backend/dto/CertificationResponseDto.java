package com.smartcareer.backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import com.smartcareer.backend.entity.StudentCertification;

public class CertificationResponseDto {
    private Long id;
    private Long studentId;
    private String certificationName;
    private String issuingOrganization;
    private LocalDate issueDate;
    private String credentialId;
    private String credentialLink;
    private String fileName;
    private String fileType;
    private Long fileSize;
    private String fileSizeFormatted;
    private boolean hasFile;
    private String fileDownloadUrl;
    private String fileViewUrl;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public CertificationResponseDto() {
    }

    public CertificationResponseDto(StudentCertification cert) {
        this.id = cert.getId();
        this.studentId = cert.getStudent().getId();
        this.certificationName = cert.getCertificationName();
        this.issuingOrganization = cert.getIssuingOrganization();
        this.issueDate = cert.getIssueDate();
        this.credentialId = cert.getCredentialId();
        this.credentialLink = cert.getCredentialLink();
        this.fileName = cert.getFileName();
        this.fileType = cert.getFileType();
        this.fileSize = cert.getFileSize();
        this.hasFile = cert.getFilePath() != null && !cert.getFilePath().isBlank();
        if (this.hasFile) {
            this.fileDownloadUrl = "/api/profile/certifications/" + cert.getId() + "/file?download=true";
            this.fileViewUrl = "/api/profile/certifications/" + cert.getId() + "/file";
            this.fileSizeFormatted = formatFileSize(cert.getFileSize());
        }
        this.createdAt = cert.getCreatedAt();
        this.updatedAt = cert.getUpdatedAt();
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

    public String getCertificationName() {
        return certificationName;
    }

    public void setCertificationName(String certificationName) {
        this.certificationName = certificationName;
    }

    public String getIssuingOrganization() {
        return issuingOrganization;
    }

    public void setIssuingOrganization(String issuingOrganization) {
        this.issuingOrganization = issuingOrganization;
    }

    public LocalDate getIssueDate() {
        return issueDate;
    }

    public void setIssueDate(LocalDate issueDate) {
        this.issueDate = issueDate;
    }

    public String getCredentialId() {
        return credentialId;
    }

    public void setCredentialId(String credentialId) {
        this.credentialId = credentialId;
    }

    public String getCredentialLink() {
        return credentialLink;
    }

    public void setCredentialLink(String credentialLink) {
        this.credentialLink = credentialLink;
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
