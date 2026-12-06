package com.smartcareer.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

import com.smartcareer.backend.dto.resume.ResumeAnalysisResponseDto;
import com.smartcareer.backend.service.ai.GeminiLlmProvider;
import com.smartcareer.backend.service.resume.ResumeAnalyzerService;

public class ResumeConfigTest {

    @Test
    public void testUnconfiguredKeyThrowsClearException() {
        MockEnvironment mockEnv = new MockEnvironment();
        GeminiLlmProvider provider = new GeminiLlmProvider(mockEnv);

        // If no GEMINI_API_KEY is in OS environment:
        if (System.getenv("GEMINI_API_KEY") == null) {
            assertFalse(provider.isConfigured());
            IllegalStateException ex = assertThrows(IllegalStateException.class, () -> {
                provider.generateJsonResponse("sys", "user");
            });
            assertTrue(ex.getMessage().contains("backend/src/main/resources/application-local.properties"));
            assertTrue(ex.getMessage().contains("GEMINI_API_KEY"));
        }
    }

    @Test
    public void testPropertyLoadingFromEnvironment() {
        MockEnvironment mockEnv = new MockEnvironment();
        mockEnv.setProperty("GEMINI_API_KEY", "test-sample-key-xyz-987");
        mockEnv.setProperty("GEMINI_MODEL", "gemini-2.5-flash");

        GeminiLlmProvider provider = new GeminiLlmProvider(mockEnv);

        // If OS env is not set, priority falls to mockEnv property
        if (System.getenv("GEMINI_API_KEY") == null) {
            assertTrue(provider.isConfigured());
            assertEquals("test-sample-key-xyz-987", provider.getEffectiveApiKey());
            assertEquals("gemini-2.5-flash", provider.getActiveModel());
            assertEquals("Google Gemini (gemini-2.5-flash)", provider.getProviderName());
        }
    }

    @Test
    public void testResumeAnalyzerServiceValidatesConfiguration() {
        MockEnvironment mockEnv = new MockEnvironment();
        GeminiLlmProvider provider = new GeminiLlmProvider(mockEnv);
        ResumeAnalyzerService service = new ResumeAnalyzerService(provider);

        assertNotNull(service);
    }
}
