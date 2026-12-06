package com.smartcareer.backend.dto.ai;

import java.util.ArrayList;
import java.util.List;

public class AiChatRequest {
    private String message;
    private List<ChatMessageDto> history = new ArrayList<>();
    private Long targetCareerId;

    public AiChatRequest() {}

    public AiChatRequest(String message) {
        this.message = message;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public List<ChatMessageDto> getHistory() {
        return history;
    }

    public void setHistory(List<ChatMessageDto> history) {
        this.history = history != null ? history : new ArrayList<>();
    }

    public Long getTargetCareerId() {
        return targetCareerId;
    }

    public void setTargetCareerId(Long targetCareerId) {
        this.targetCareerId = targetCareerId;
    }
}
