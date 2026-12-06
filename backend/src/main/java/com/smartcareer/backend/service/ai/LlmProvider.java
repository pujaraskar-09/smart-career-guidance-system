package com.smartcareer.backend.service.ai;

import java.util.List;
import com.smartcareer.backend.dto.ai.ChatMessageDto;

public interface LlmProvider {
    String generateResponse(String systemPrompt, List<ChatMessageDto> history, String userMessage);
    boolean isConfigured();
    String getProviderName();
}
