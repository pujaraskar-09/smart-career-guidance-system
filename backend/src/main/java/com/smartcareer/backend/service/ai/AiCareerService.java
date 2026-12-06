package com.smartcareer.backend.service.ai;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;

import com.smartcareer.backend.dto.ai.AiChatAction;
import com.smartcareer.backend.dto.ai.AiChatRequest;
import com.smartcareer.backend.dto.ai.AiChatResponse;
import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.Student;

@Service
public class AiCareerService {

    private final AiContextService aiContextService;
    private final GeminiLlmProvider geminiLlmProvider;
    private final ContextualFallbackLlmProvider fallbackLlmProvider;

    public AiCareerService(
            AiContextService aiContextService,
            GeminiLlmProvider geminiLlmProvider,
            ContextualFallbackLlmProvider fallbackLlmProvider) {
        this.aiContextService = aiContextService;
        this.geminiLlmProvider = geminiLlmProvider;
        this.fallbackLlmProvider = fallbackLlmProvider;
    }

    public AiChatResponse processChat(Long studentId, AiChatRequest request) {
        StudentCareerContext ctx = aiContextService.buildContext(studentId, request.getTargetCareerId());
        String userMessage = request.getMessage();

        String responseText = null;
        String modelUsed = "Contextual Career Engine";

        // Try Gemini LLM if configured
        if (geminiLlmProvider.isConfigured()) {
            String systemPrompt = buildSystemPrompt(ctx);
            responseText = geminiLlmProvider.generateResponse(systemPrompt, request.getHistory(), userMessage);
            if (responseText != null && !responseText.isBlank()) {
                modelUsed = geminiLlmProvider.getProviderName();
            }
        }

        // Fall back to our deterministic contextual engine
        if (responseText == null || responseText.isBlank()) {
            responseText = fallbackLlmProvider.generateContextualResponse(ctx, userMessage);
        }

        AiChatResponse response = new AiChatResponse(responseText);
        response.setModelUsed(modelUsed);
        response.setPersonalized(ctx.getStudent() != null);

        // Generate contextual suggestions & navigation actions
        response.setSuggestions(generateSuggestions(userMessage, ctx));
        response.setActions(generateActions(userMessage, ctx));

        return response;
    }

    private String buildSystemPrompt(StudentCareerContext ctx) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are the AI Career Assistant for the Smart Career Guidance System. ")
          .append("You are a professional, encouraging college-level IT career counselor.\n")
          .append("Your goal is to provide specific, realistic, and actionable guidance regarding IT careers, ")
          .append("skills, skill gaps, technologies, tools, learning roadmaps, projects, and interview preparation.\n\n")
          .append("IMPORTANT RULES:\n")
          .append("1. Always prioritize the student's actual database profile, active target career, and skill gap data.\n")
          .append("2. Do not invent fake percentages or fake URLs. Recommend real, authentic industry resources and tools.\n")
          .append("3. For out-of-domain questions (weather, sports, politics, general trivia), politely remind the student that you specialize in IT career guidance.\n")
          .append("4. Support natural language in English, Marathi, or mixed Marathi-English.\n")
          .append("5. Keep responses structured using markdown: short paragraphs, bullet points, and numbered action steps.\n\n");

        sb.append(ctx.toSystemPromptContext());
        return sb.toString();
    }

    private List<String> generateSuggestions(String userMsg, StudentCareerContext ctx) {
        List<String> suggestions = new ArrayList<>();
        String msg = userMsg != null ? userMsg.toLowerCase(Locale.ROOT) : "";

        if (msg.contains("skill") || msg.contains("learn first")) {
            suggestions.add("What is my next roadmap step?");
            suggestions.add("Which resources should I start with?");
            suggestions.add("Suggest a beginner project for this skill.");
        } else if (msg.contains("roadmap") || msg.contains("step")) {
            suggestions.add("What projects should I build?");
            suggestions.add("Which tools are used in this career?");
            suggestions.add("How should I prepare for interviews?");
        } else if (msg.contains("project")) {
            suggestions.add("How do I deploy my project?");
            suggestions.add("Do I need Git and GitHub?");
            suggestions.add("How should I prepare for technical interviews?");
        } else {
            suggestions.add("Which skills should I improve?");
            suggestions.add("Explain my 7-phase roadmap.");
            suggestions.add("What are the alternative careers for me?");
            suggestions.add("How can I improve my interview readiness?");
        }
        return suggestions;
    }

    private List<AiChatAction> generateActions(String userMsg, StudentCareerContext ctx) {
        List<AiChatAction> actions = new ArrayList<>();
        String msg = userMsg != null ? userMsg.toLowerCase(Locale.ROOT) : "";

        actions.add(new AiChatAction("NAVIGATE", "skills", "📊 View Skill Gap"));
        actions.add(new AiChatAction("NAVIGATE", "roadmap", "🗺️ View Roadmap"));
        actions.add(new AiChatAction("NAVIGATE", "resources", "📖 View Resources"));

        if (msg.contains("career") || msg.contains("alternative") || msg.contains("recommend")) {
            actions.add(new AiChatAction("NAVIGATE", "recommendation", "🎯 View Recommendations"));
            actions.add(new AiChatAction("NAVIGATE", "careers", "💼 Explore Careers"));
        }

        if (ctx.getAssessment() == null) {
            actions.add(0, new AiChatAction("NAVIGATE", "assessment", "📝 Take Assessment"));
        }

        return actions;
    }

    public List<String> getDefaultSuggestions() {
        return List.of(
            "Which career is suitable for me?",
            "Which skills should I improve?",
            "What should I learn first?",
            "Explain my 7-phase roadmap.",
            "Do I need Git and GitHub?",
            "Should I learn Docker?",
            "What projects should I build?",
            "How should I prepare for interviews?"
        );
    }
}
