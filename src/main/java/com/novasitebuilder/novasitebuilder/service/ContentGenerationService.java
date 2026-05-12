package com.novasitebuilder.novasitebuilder.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class ContentGenerationService {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final GeminiService geminiService;

    public ContentGenerationService(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    public Map<String, Object> generateWebsiteContent(String businessName, String industry,
                                                       List<String> services, String targetAudience, String toneStyle) {
        requireGemini();
        return geminiService.generateWebsiteContent(
                defaultText(businessName, "Business"),
                defaultText(industry, "Professional Services"),
                services != null ? services : List.of(),
                defaultText(targetAudience, "customers"),
                defaultText(toneStyle, "professional")
        );
    }

    public Map<String, Object> generateHeroContent(String businessName, String industry,
                                                    List<String> services, String targetAudience, String toneStyle) {
        return generateRequiredSection("hero", businessName, industry, services, targetAudience, toneStyle);
    }

    public Map<String, Object> generateAboutContent(String businessName, String industry,
                                                     String targetAudience, String toneStyle) {
        return generateRequiredSection("about", businessName, industry, List.of(), targetAudience, toneStyle);
    }

    public Map<String, Object> generateServicesContent(String businessName, String industry, List<String> services,
                                                        String targetAudience, String toneStyle) {
        return generateRequiredSection("services", businessName, industry, services, targetAudience, toneStyle);
    }

    public Map<String, Object> generateFAQContent(String businessName, String industry,
                                                   List<String> services, String targetAudience, String toneStyle) {
        return generateRequiredSection("faq", businessName, industry, services, targetAudience, toneStyle);
    }

    public Map<String, Object> generateCTAContent(String businessName, String industry,
                                                  String targetAudience, String toneStyle) {
        return generateRequiredSection("cta", businessName, industry, List.of(), targetAudience, toneStyle);
    }

    public Map<String, Object> generateTestimonialsContent(String businessName, String industry,
                                                            String targetAudience, String toneStyle) {
        return generateRequiredSection("testimonials", businessName, industry, List.of(), targetAudience, toneStyle);
    }

    public Map<String, Object> generateContactContent(String businessName, String industry,
                                                       String targetAudience, String toneStyle) {
        return generateRequiredSection("contact", businessName, industry, List.of(), targetAudience, toneStyle);
    }

    public Map<String, Object> generateSEOContent(String businessName, String industry,
                                                   List<String> services, String targetAudience, String toneStyle) {
        return generateRequiredSection("seo", businessName, industry, services, targetAudience, toneStyle);
    }

    public Map<String, Object> generateTheme(String toneStyle) {
        requireGemini();
        return geminiService.generateTheme(defaultText(toneStyle, "professional"));
    }

    public String toJson(Map<String, Object> data) {
        try {
            return objectMapper.writeValueAsString(data);
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize content", e);
        }
    }

    private Map<String, Object> generateRequiredSection(String sectionType,
                                                        String businessName,
                                                        String industry,
                                                        List<String> services,
                                                        String targetAudience,
                                                        String toneStyle) {
        requireGemini();
        return geminiService.generateSectionContent(
                sectionType,
                defaultText(businessName, "Business"),
                defaultText(industry, "Professional Services"),
                services != null ? services : List.of(),
                defaultText(targetAudience, "customers"),
                defaultText(toneStyle, "professional")
        );
    }

    private void requireGemini() {
        if (!geminiService.isConfigured()) {
            throw new IllegalStateException("Gemini is not configured. Add GEMINI_API_KEY to the root .env file or deployment environment variables.");
        }
    }

    private String defaultText(String value, String fallback) {
        return value != null && !value.isBlank() ? value : fallback;
    }
}
