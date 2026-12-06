package com.smartcareer.backend.dto.ai;

public class ChatMessageDto {
    private String role; // "user", "assistant", "system"
    private String content;
    private Long timestamp;

    public ChatMessageDto() {
        this.timestamp = System.currentTimeMillis();
    }

    public ChatMessageDto(String role, String content) {
        this.role = role;
        this.content = content;
        this.timestamp = System.currentTimeMillis();
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public Long getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Long timestamp) {
        this.timestamp = timestamp;
    }
}
