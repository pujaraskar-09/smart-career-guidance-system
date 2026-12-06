package com.smartcareer.backend.service.resume;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartcareer.backend.dto.resume.ResumeAnalysisResponseDto;
import com.smartcareer.backend.service.ai.GeminiLlmProvider;

@Service
public class ResumeAnalyzerService {

    private static final Logger logger = LoggerFactory.getLogger(ResumeAnalyzerService.class);

    private final GeminiLlmProvider geminiLlmProvider;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public ResumeAnalyzerService(GeminiLlmProvider geminiLlmProvider) {
        this.geminiLlmProvider = geminiLlmProvider;
    }

    /**
     * Extracts plain text from an uploaded text-based PDF.
     * Validates both filename extension and application/pdf content type.
     */
    public String extractTextFromPdf(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please upload your resume first.");
        }

        String filename = file.getOriginalFilename();
        String contentType = file.getContentType();
        boolean hasPdfExt = filename != null && filename.toLowerCase().endsWith(".pdf");
        boolean hasPdfMime = contentType != null && (contentType.equalsIgnoreCase("application/pdf") || contentType.equalsIgnoreCase("application/x-pdf"));

        if (!hasPdfExt && !hasPdfMime) {
            throw new IllegalArgumentException("Please upload a PDF resume.");
        }

        // 10MB limit
        if (file.getSize() > 10L * 1024 * 1024) {
            throw new IllegalArgumentException("File size exceeds the 10MB limit. Please upload a smaller PDF.");
        }

        try (InputStream inputStream = file.getInputStream();
             PDDocument document = PDDocument.load(inputStream)) {

            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            String extracted = stripper.getText(document);

            if (extracted == null || extracted.trim().length() < 30) {
                throw new IllegalArgumentException("We could not extract readable text from this PDF. Please upload a text-based PDF resume.");
            }

            return extracted.trim();
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            logger.warn("PDF extraction failed: {}", e.getMessage());
            throw new IllegalArgumentException("We could not extract readable text from this PDF. Please upload a text-based PDF resume.");
        }
    }

    /**
     * Executes real AI analysis on the extracted resume text using Google Gemini.
     */
    public ResumeAnalysisResponseDto analyzeResume(MultipartFile file, Long studentId) {
        String resumeText = extractTextFromPdf(file);
        logger.info("PDF text extraction completed successfully. Extracted length: {} characters.", resumeText.length());

        if (!geminiLlmProvider.isConfigured()) {
            logger.warn("AI Provider (Gemini) is not configured. Set GEMINI_API_KEY in backend/src/main/resources/application-local.properties or environment variable.");
            throw new IllegalStateException("Gemini AI API key is not configured. Please configure GEMINI_API_KEY in backend/src/main/resources/application-local.properties or as an environment variable.");
        }

        String systemPrompt = "You are a professional resume reviewer and interview preparation assistant.\n\n" +
            "Analyze ONLY the resume text provided by the candidate.\n" +
            "Do not invent or assume information that is not present in the resume.\n\n" +
            "Evaluate the resume and return:\n" +
            "1. Estimated ATS compatibility score from 0-100 (based on standard sections, relevant keywords, clarity, formatting suitability for ATS text extraction).\n" +
            "2. Overall resume score from 0-100 (based on completeness, clarity, relevance, professional writing, project/experience quality, education, achievements, overall job-readiness).\n" +
            "3. Skills actually detected in the resume (technical skills, tools, languages, frameworks). Do not invent skills that are not present. If none detected, return an empty array.\n" +
            "4. Resume strengths (short, clear bullet points highlighting genuine strengths found in this specific resume).\n" +
            "5. Specific improvement suggestions (short, actionable points addressing real gaps or missing elements in this specific resume).\n" +
            "6. 5-10 interview questions based specifically on the candidate's actual projects, skills, education, and experience present in this resume. Questions must feel like an actual technical/hiring interviewer read this specific resume.\n\n" +
            "Return ONLY a valid JSON object matching this exact schema:\n" +
            "{\n" +
            "  \"atsScore\": <integer between 0 and 100>,\n" +
            "  \"resumeScore\": <integer between 0 and 100>,\n" +
            "  \"detectedSkills\": [\"<skill1>\", \"<skill2>\", ...],\n" +
            "  \"strengths\": [\"<strength1>\", \"<strength2>\", ...],\n" +
            "  \"improvements\": [\"<improvement1>\", \"<improvement2>\", ...],\n" +
            "  \"interviewQuestions\": [\"<question1>\", \"<question2>\", ...]\n" +
            "}";

        String userPrompt = "Candidate Resume Text to Analyze:\n\n" + resumeText;

        String rawResponse = geminiLlmProvider.generateJsonResponse(systemPrompt, userPrompt);
        if (rawResponse == null || rawResponse.isBlank()) {
            rawResponse = geminiLlmProvider.generateResponse(systemPrompt, null, userPrompt);
        }

        if (rawResponse == null || rawResponse.isBlank()) {
            logger.warn("AI model returned empty response for resume analysis.");
            throw new IllegalStateException("Gemini AI did not return a response. Please check your network connection and API key quota.");
        }

        return parseAiResponse(rawResponse);
    }

    private ResumeAnalysisResponseDto parseAiResponse(String raw) {
        try {
            String clean = cleanJson(raw);
            JsonNode root = objectMapper.readTree(clean);

            int ats = clamp(root.path("atsScore").asInt(75), 0, 100);
            int resume = clamp(root.path("resumeScore").asInt(75), 0, 100);

            List<String> skills = extractStringList(root.path("detectedSkills"));
            List<String> strengths = extractStringList(root.path("strengths"));
            List<String> improvements = extractStringList(root.path("improvements"));
            List<String> questions = extractStringList(root.path("interviewQuestions"));

            ResumeAnalysisResponseDto dto = new ResumeAnalysisResponseDto(ats, resume, skills, strengths, improvements, questions);
            dto.setModelUsed(geminiLlmProvider.getProviderName());
            logger.info("Resume analysis successfully parsed. Detected skills count: {}, Questions count: {}", skills.size(), questions.size());
            return dto;
        } catch (Exception e) {
            logger.warn("Failed to parse AI JSON response: {}", e.getMessage());
            throw new IllegalStateException("Unable to parse AI response into structured resume data: " + e.getMessage());
        }
    }

    private String cleanJson(String raw) {
        String trimmed = raw.trim();
        if (trimmed.startsWith("```json")) {
            trimmed = trimmed.substring(7);
        } else if (trimmed.startsWith("```")) {
            trimmed = trimmed.substring(3);
        }
        if (trimmed.endsWith("```")) {
            trimmed = trimmed.substring(0, trimmed.length() - 3);
        }
        trimmed = trimmed.trim();

        // If enclosed in outer curly braces, find the substring
        int firstBrace = trimmed.indexOf('{');
        int lastBrace = trimmed.lastIndexOf('}');
        if (firstBrace >= 0 && lastBrace > firstBrace) {
            trimmed = trimmed.substring(firstBrace, lastBrace + 1);
        }

        return trimmed;
    }

    private List<String> extractStringList(JsonNode node) {
        List<String> list = new ArrayList<>();
        if (node != null && node.isArray()) {
            for (JsonNode item : node) {
                if (item.isTextual() && !item.asText().isBlank()) {
                    list.add(item.asText().trim());
                }
            }
        }
        return list;
    }

    private int clamp(int val, int min, int max) {
        return Math.max(min, Math.min(max, val));
    }
}