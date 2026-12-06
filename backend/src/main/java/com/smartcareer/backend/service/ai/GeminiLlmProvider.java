package com.smartcareer.backend.service.ai;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartcareer.backend.dto.ai.ChatMessageDto;

import jakarta.annotation.PostConstruct;

@Component
public class GeminiLlmProvider implements LlmProvider {

    private static final Logger logger = LoggerFactory.getLogger(GeminiLlmProvider.class);

    private final Environment environment;

    @Value("${app.ai.gemini.api-key:}")
    private String apiKey;

    @Value("${app.ai.gemini.model:gemini-2.5-flash}")
    private String modelName;

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public GeminiLlmProvider() {
        this(null);
    }

    public GeminiLlmProvider(Environment environment) {
        this.environment = environment;
        this.objectMapper = new ObjectMapper();
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();
    }

    @PostConstruct
    public void logConfigurationStatus() {
        String effectiveKey = getEffectiveApiKey();
        boolean configured = (effectiveKey != null && !effectiveKey.isBlank());
        String activeModel = getActiveModel();
        logger.info("=== Gemini AI Provider Status: configured={}, model={} ===", configured, activeModel);
    }

    public String getEffectiveApiKey() {
        // Priority 1: Environment variable GEMINI_API_KEY
        String envKey = System.getenv("GEMINI_API_KEY");
        if (envKey != null && !envKey.trim().isEmpty()) {
            return envKey.trim();
        }

        // Priority 2: application-local.properties / Spring Environment GEMINI_API_KEY
        if (environment != null) {
            String localKey = environment.getProperty("GEMINI_API_KEY");
            if (localKey != null && !localKey.trim().isEmpty()) {
                return localKey.trim();
            }
            String appKey = environment.getProperty("app.ai.gemini.api-key");
            if (appKey != null && !appKey.trim().isEmpty()) {
                return appKey.trim();
            }
            String altKey = environment.getProperty("gemini.api-key");
            if (altKey != null && !altKey.trim().isEmpty()) {
                return altKey.trim();
            }
        }

        if (apiKey != null && !apiKey.trim().isEmpty()) {
            return apiKey.trim();
        }

        // Priority 3: Fallback environment variables
        String altEnv = System.getenv("AI_API_KEY");
        if (altEnv != null && !altEnv.trim().isEmpty()) return altEnv.trim();

        altEnv = System.getenv("AI_PROVIDER_API_KEY");
        if (altEnv != null && !altEnv.trim().isEmpty()) return altEnv.trim();

        String propKey = System.getProperty("GEMINI_API_KEY");
        if (propKey != null && !propKey.trim().isEmpty()) return propKey.trim();

        return null;
    }

    @Override
    public boolean isConfigured() {
        return getEffectiveApiKey() != null;
    }

    public String getActiveModel() {
        if (environment != null) {
            String envModel = environment.getProperty("GEMINI_MODEL");
            if (envModel != null && !envModel.trim().isEmpty()) {
                return envModel.trim();
            }
        }
        return modelName != null && !modelName.isBlank() ? modelName.trim() : "gemini-2.5-flash";
    }

    @Override
    public String getProviderName() {
        return "Google Gemini (" + getActiveModel() + ")";
    }

    @Override
    public String generateResponse(String systemPrompt, List<ChatMessageDto> history, String userMessage) {
        String effectiveKey = getEffectiveApiKey();
        if (effectiveKey == null) {
            return null;
        }

        try {
            String activeModel = getActiveModel();
            String endpoint = "https://generativelanguage.googleapis.com/v1beta/models/" + activeModel + ":generateContent";

            StringBuilder jsonBuilder = new StringBuilder();
            jsonBuilder.append("{");

            // System instructions
            if (systemPrompt != null && !systemPrompt.isBlank()) {
                jsonBuilder.append("\"systemInstruction\":{\"parts\":[{\"text\":")
                        .append(escapeJson(systemPrompt))
                        .append("}]},");
            }

            jsonBuilder.append("\"contents\":[");
            boolean firstContent = true;

            // Multi-turn history
            if (history != null) {
                for (ChatMessageDto msg : history) {
                    if (msg.getContent() == null || msg.getContent().isBlank()) continue;
                    if (!firstContent) jsonBuilder.append(",");
                    firstContent = false;

                    String role = "user".equalsIgnoreCase(msg.getRole()) ? "user" : "model";
                    jsonBuilder.append("{\"role\":\"").append(role).append("\",\"parts\":[{\"text\":")
                            .append(escapeJson(msg.getContent()))
                            .append("}]}");
                }
            }

            // Current message
            if (!firstContent) jsonBuilder.append(",");
            jsonBuilder.append("{\"role\":\"user\",\"parts\":[{\"text\":")
                    .append(escapeJson(userMessage))
                    .append("}]}");

            jsonBuilder.append("]}");

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(endpoint))
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", effectiveKey)
                    .timeout(Duration.ofSeconds(30))
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBuilder.toString()))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                String extracted = extractGeminiText(response.body());
                if (extracted != null && !extracted.isBlank()) {
                    return extracted;
                }
            } else {
                logger.warn("Gemini API call returned HTTP: {} - Body: {}", response.statusCode(), response.body());
            }
        } catch (Exception e) {
            logger.warn("Gemini API execution error: {}", e.getMessage());
        }

        return null;
    }

    /**
     * Executes structured JSON inference with Google Gemini AI.
     * Throws descriptive IllegalStateException on configuration or API errors so the caller can report exact details.
     */
    public String generateJsonResponse(String systemPrompt, String userMessage) {
        String effectiveKey = getEffectiveApiKey();
        String activeModel = getActiveModel();
        boolean hasKey = (effectiveKey != null);
        logger.info("Gemini resume analysis request initiated. Key configured: {}, Model: {}", hasKey, activeModel);

        if (!hasKey) {
            throw new IllegalStateException("Gemini AI API key is not configured. Please configure GEMINI_API_KEY in backend/src/main/resources/application-local.properties or as an environment variable.");
        }

        return executeGeminiJsonCall(activeModel, effectiveKey, systemPrompt, userMessage, true);
    }

    private String executeGeminiJsonCall(String model, String effectiveKey, String systemPrompt, String userMessage, boolean allowFallback) {
        try {
            String endpoint = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
            logger.info("Dispatching Gemini JSON inference request to model: {}", model);

            StringBuilder jsonBuilder = new StringBuilder();
            jsonBuilder.append("{");

            if (systemPrompt != null && !systemPrompt.isBlank()) {
                jsonBuilder.append("\"systemInstruction\":{\"parts\":[{\"text\":")
                        .append(escapeJson(systemPrompt))
                        .append("}]},");
            }

            // Request structured JSON output
            jsonBuilder.append("\"generationConfig\":{\"responseMimeType\":\"application/json\"},");

            jsonBuilder.append("\"contents\":[");
            jsonBuilder.append("{\"role\":\"user\",\"parts\":[{\"text\":")
                    .append(escapeJson(userMessage))
                    .append("}]}");
            jsonBuilder.append("]}");

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(endpoint))
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", effectiveKey)
                    .timeout(Duration.ofSeconds(45))
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBuilder.toString()))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            logger.info("Gemini API call responded with HTTP status: {}", response.statusCode());

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                String extracted = extractGeminiText(response.body());
                if (extracted != null && !extracted.isBlank()) {
                    return extracted;
                }
                throw new IllegalStateException("Gemini AI returned a response without valid text content.");
            }

            // Handle 404 with fallback model (e.g. gemini-1.5-flash)
            if (response.statusCode() == 404 && allowFallback && !model.equals("gemini-1.5-flash")) {
                logger.info("Model {} returned 404, falling back to gemini-1.5-flash", model);
                return executeGeminiJsonCall("gemini-1.5-flash", effectiveKey, systemPrompt, userMessage, false);
            }

            // Extract detailed error message from Gemini error response
            String errorDetail = extractGeminiErrorMessage(response.body(), response.statusCode());
            logger.warn("Gemini API call failed with HTTP {}: {}", response.statusCode(), errorDetail);

            if (response.statusCode() == 401 || response.statusCode() == 403) {
                throw new IllegalStateException("Gemini AI authentication error (HTTP " + response.statusCode() + "): Invalid or unauthorized API key. Please verify your GEMINI_API_KEY.");
            } else if (response.statusCode() == 429) {
                throw new IllegalStateException("Gemini AI rate limit reached (HTTP 429): Quota exceeded. Please try again shortly.");
            } else {
                throw new IllegalStateException("Gemini AI error (HTTP " + response.statusCode() + "): " + errorDetail);
            }
        } catch (IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            logger.error("Gemini API network/execution failure: {}", e.getMessage());
            throw new IllegalStateException("Gemini AI connection failed: " + e.getMessage());
        }
    }

    private String extractGeminiErrorMessage(String responseBody, int statusCode) {
        if (responseBody == null || responseBody.isBlank()) {
            return "HTTP " + statusCode;
        }
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode errorNode = root.path("error");
            if (!errorNode.isMissingNode()) {
                String message = errorNode.path("message").asText(null);
                if (message != null && !message.isBlank()) {
                    return message;
                }
            }
        } catch (Exception ignored) {}
        return responseBody.length() > 200 ? responseBody.substring(0, 200) + "..." : responseBody;
    }

    private String extractGeminiText(String json) {
        if (json == null || json.isBlank()) return null;
        try {
            JsonNode root = objectMapper.readTree(json);
            JsonNode candidates = root.path("candidates");
            if (candidates.isArray() && !candidates.isEmpty()) {
                JsonNode parts = candidates.get(0).path("content").path("parts");
                if (parts.isArray() && !parts.isEmpty()) {
                    for (JsonNode part : parts) {
                        if (part.has("text")) {
                            return part.path("text").asText();
                        }
                    }
                }
            }
        } catch (Exception e) {
            logger.warn("Jackson extraction failed, falling back to regex: {}", e.getMessage());
        }

        // Fallback regex in case of non-standard envelope
        Pattern pattern = Pattern.compile("\"text\"\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"");
        Matcher matcher = pattern.matcher(json);
        if (matcher.find()) {
            return unescapeJson(matcher.group(1));
        }
        return null;
    }

    private static String escapeJson(String s) {
        if (s == null) return "\"\"";
        StringBuilder sb = new StringBuilder();
        sb.append('"');
        for (char c : s.toCharArray()) {
            switch (c) {
                case '"' -> sb.append("\\\"");
                case '\\' -> sb.append("\\\\");
                case '\b' -> sb.append("\\b");
                case '\f' -> sb.append("\\f");
                case '\n' -> sb.append("\\n");
                case '\r' -> sb.append("\\r");
                case '\t' -> sb.append("\\t");
                default -> {
                    if (c < ' ') {
                        sb.append(String.format("\\u%04x", (int) c));
                    } else {
                        sb.append(c);
                    }
                }
            }
        }
        sb.append('"');
        return sb.toString();
    }

    private static String unescapeJson(String s) {
        StringBuilder sb = new StringBuilder();
        int i = 0;
        while (i < s.length()) {
            char c = s.charAt(i);
            if (c == '\\' && i + 1 < s.length()) {
                char next = s.charAt(i + 1);
                switch (next) {
                    case '"' -> { sb.append('"'); i += 2; }
                    case '\\' -> { sb.append('\\'); i += 2; }
                    case 'n' -> { sb.append('\n'); i += 2; }
                    case 'r' -> { sb.append('\r'); i += 2; }
                    case 't' -> { sb.append('\t'); i += 2; }
                    case 'b' -> { sb.append('\b'); i += 2; }
                    case 'f' -> { sb.append('\f'); i += 2; }
                    case 'u' -> {
                        if (i + 5 < s.length()) {
                            try {
                                int code = Integer.parseInt(s.substring(i + 2, i + 6), 16);
                                sb.append((char) code);
                                i += 6;
                            } catch (NumberFormatException ignored) {
                                sb.append(c);
                                i++;
                            }
                        } else {
                            sb.append(c);
                            i++;
                        }
                    }
                    default -> { sb.append(next); i += 2; }
                }
            } else {
                sb.append(c);
                i++;
            }
        }
        return sb.toString();
    }
}
