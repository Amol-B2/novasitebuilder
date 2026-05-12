package com.novasitebuilder.novasitebuilder.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    private static final String API_BASE = "https://generativelanguage.googleapis.com/v1beta/models/";

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final String apiKey;
    private final String textModel;
    private final String imageModel;

    public GeminiService(ObjectMapper objectMapper,
                         @Value("${app.gemini.api-key:}") String apiKey,
                         @Value("${app.gemini.text-model:gemini-2.5-flash-lite}") String textModel,
                         @Value("${app.gemini.image-model:imagen-4.0-generate-preview-06-06}") String imageModel) {
        this.objectMapper = objectMapper;
        this.apiKey = apiKey;
        this.textModel = textModel;
        this.imageModel = imageModel;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();
    }

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    public Map<String, Object> generateSectionContent(String sectionType,
                                                       String businessName,
                                                       String industry,
                                                       List<String> services,
                                                       String targetAudience,
                                                       String toneStyle) {
        ensureConfigured();
        String prompt = """
                Act as a strong brand strategist, website copywriter, and art director for a small business website.
                Generate one editable website section that feels intentional, distinctive, and commercially credible.
                Return only valid JSON. Do not wrap it in markdown.

                Business:
                - Name: %s
                - Industry: %s
                - Services: %s
                - Target audience: %s
                - Tone/style: %s

                Section type: %s

                Creative direction:
                - Give the business a clear brand voice, not generic SaaS filler.
                - Make the copy feel specific to the audience's desires, anxieties, and buying motivations.
                - Use stronger emotional framing, sharper positioning, and more memorable phrasing.
                - Keep wording polished and premium, but avoid buzzword soup and vague claims.
                - Let the requested tone/style influence rhythm, vocabulary, and confidence level.
                - The section should imply a visual mood and design atmosphere through the language choices.

                Required JSON shape by section type:
                hero: { "headline": string, "subheadline": string, "cta_text": string, "cta_link": string, "background_image": string, "overlay_opacity": number, "logo_url": string }
                about: { "title": string, "description": string, "mission_statement": string, "image": string }
                services: { "title": string, "subtitle": string, "services": [ { "name": string, "description": string, "icon": string, "image": string } ] }
                testimonials: { "title": string, "subtitle": string, "testimonials": [ { "name": string, "role": string, "company": string, "quote": string, "avatar": string, "rating": number } ] }
                faq: { "title": string, "subtitle": string, "faqs": [ { "question": string, "answer": string } ] }
                cta: { "headline": string, "description": string, "button_text": string, "button_link": string, "background_image": string }
                contact: { "title": string, "subtitle": string, "email": string, "phone": string, "address": string, "business_hours": string }
                seo: { "meta_title": string, "meta_description": string, "keywords": [string], "og_title": string, "og_description": string }

                Use empty strings for image URL fields because a separate image model fills those later.
                Section-specific guidance:
                - hero: headline should feel brand-led and punchy, subheadline should sell the value clearly, cta_text should feel enticing instead of generic.
                - about: make the business feel real, grounded, and differentiated.
                - services: each service should sound valuable and outcome-oriented, not like a label with filler text.
                - testimonials: quotes should feel believable, vivid, and specific.
                - faq: answer likely objections with clarity and confidence.
                - cta: make the call-to-action feel urgent, desirable, and aligned with the brand tone.
                - seo: keep metadata persuasive and search-friendly, not robotic.

                Keep the copy concise enough for a landing page, but rich enough to feel designed rather than autogenerated.
                """.formatted(businessName, industry, String.join(", ", services), targetAudience, toneStyle, sectionType);

        return generateJsonObject(prompt);
    }

    public Map<String, Object> generateWebsiteContent(String businessName,
                                                       String industry,
                                                       List<String> services,
                                                       String targetAudience,
                                                       String toneStyle) {
        ensureConfigured();
        String prompt = """
                Act as a strong brand strategist, website copywriter, and art director.
                Generate a complete editable small-business website as structured JSON.
                Return only valid JSON. Do not wrap it in markdown.

                Business:
                - Name: %s
                - Industry: %s
                - Services: %s
                - Target audience: %s
                - Tone/style: %s

                Art direction goals:
                - Create a distinct brand personality that suits this business instead of generic template language.
                - Give the website a clear visual attitude through color direction, typography choice, and section mood.
                - Make the design feel like it belongs to this industry and audience.
                - Avoid bland corporate filler, weak CTAs, and interchangeable wording.
                - Make the output feel polished enough to be a strong first draft from a premium website builder.

                Required exact shape:
                {
                  "theme": {
                    "primaryColor": "#000000",
                    "secondaryColor": "#000000",
                    "accentColor": "#000000",
                    "backgroundColor": "#ffffff",
                    "textColor": "#111827",
                    "fontFamily": "Inter",
                    "borderRadius": "8"
                  },
                  "sections": [
                    { "section_type": "hero", "section_order": 0, "content": { "headline": string, "subheadline": string, "cta_text": string, "cta_link": string, "background_image": string, "overlay_opacity": number, "logo_url": string } },
                    { "section_type": "about", "section_order": 1, "content": { "title": string, "description": string, "mission_statement": string, "image": string } },
                    { "section_type": "services", "section_order": 2, "content": { "title": string, "subtitle": string, "services": [ { "name": string, "description": string, "icon": string, "image": string } ] } },
                    { "section_type": "testimonials", "section_order": 3, "content": { "title": string, "subtitle": string, "testimonials": [ { "name": string, "role": string, "company": string, "quote": string, "avatar": string, "rating": number } ] } },
                    { "section_type": "faq", "section_order": 4, "content": { "title": string, "subtitle": string, "faqs": [ { "question": string, "answer": string } ] } },
                    { "section_type": "cta", "section_order": 5, "content": { "headline": string, "description": string, "button_text": string, "button_link": string, "background_image": string } },
                    { "section_type": "contact", "section_order": 6, "content": { "title": string, "subtitle": string, "email": string, "phone": string, "address": string, "business_hours": string } },
                    { "section_type": "seo", "section_order": 7, "content": { "meta_title": string, "meta_description": string, "keywords": [string], "og_title": string, "og_description": string } }
                  ]
                }

                Rules:
                - Keep all copy specific to the business.
                - Match the requested tone/style.
                - Include all listed services in the services section.
                - Use empty strings for image URL fields because a separate image model fills images later.
                - Keep sections concise, polished, and suitable for direct editing in a no-code website builder.
                - Theme guidance:
                  primaryColor should be the dominant brand color.
                  secondaryColor should support the palette rather than duplicate the primary color.
                  accentColor should create contrast and button energy.
                  backgroundColor and textColor should feel intentional for the tone and remain readable.
                  fontFamily should be chosen for brand character, not just safety.
                  borderRadius should match the tone: tighter for luxury/minimal/editorial, softer for friendly/playful, balanced for professional.
                - Copy guidance:
                  hero should have a sharper headline and a more compelling CTA than "Get Started".
                  about should sound lived-in and credible.
                  services should emphasize outcomes and experience.
                  CTA should feel persuasive and visually charged.
                  SEO metadata should be useful and specific.
                """.formatted(businessName, industry, String.join(", ", services), targetAudience, toneStyle);

        return generateJsonObject(prompt);
    }

    public Map<String, Object> generateTheme(String toneStyle) {
        ensureConfigured();
        String prompt = """
                Generate a distinctive website theme JSON for tone/style "%s".
                Return only valid JSON with this exact shape:
                {
                  "primaryColor": "#000000",
                  "secondaryColor": "#000000",
                  "accentColor": "#000000",
                  "backgroundColor": "#ffffff",
                  "textColor": "#111827",
                  "fontFamily": "Inter",
                  "borderRadius": "8"
                }
                Direction:
                - Use accessible contrast.
                - Choose a palette with real brand character, not minor variations of the same hue.
                - Make the typography choice feel intentional and aligned with the tone.
                - Use a Google-font-style font name.
                - Let border radius express the tone.
                """.formatted(toneStyle);
        return generateJsonObject(prompt);
    }

    public String generateImageDataUrl(String prompt, String imageType, String businessName, String industry) {
        ensureConfigured();
        String aspectRatio = switch (imageType == null ? "" : imageType) {
            case "hero", "banner" -> "16:9";
            case "about", "service" -> "4:3";
            case "logo" -> "1:1";
            default -> "16:9";
        };
        String fullPrompt = """
                Create a polished website %s image for "%s", a %s business.
                Visual brief: %s
                Style: premium commercial web design asset, clean composition, realistic lighting, no readable text, no watermark.
                """.formatted(imageType, businessName, industry, prompt);

        try {
            if (!imageModel.toLowerCase().startsWith("imagen")) {
                Map<String, Object> body = Map.of(
                        "contents", List.of(Map.of(
                                "parts", List.of(Map.of("text", fullPrompt))
                        )),
                        "generationConfig", Map.of(
                                "responseModalities", List.of("IMAGE"),
                                "imageConfig", Map.of("aspectRatio", aspectRatio)
                        )
                );
                JsonNode root = postJson(imageModel + ":generateContent", body);
                JsonNode parts = root.path("candidates").path(0).path("content").path("parts");
                for (JsonNode part : parts) {
                    String base64 = firstText(
                            part.path("inlineData").path("data"),
                            part.path("inline_data").path("data")
                    );
                    if (base64 != null && !base64.isBlank()) {
                        String mimeType = firstText(
                                part.path("inlineData").path("mimeType"),
                                part.path("inline_data").path("mime_type")
                        );
                        return "data:" + (mimeType != null ? mimeType : "image/png") + ";base64," + base64;
                    }
                }
                throw new RuntimeException("Gemini image response did not include inline image data");
            }

            Map<String, Object> body = Map.of(
                    "instances", List.of(Map.of("prompt", fullPrompt)),
                    "parameters", Map.of(
                            "sampleCount", 1,
                            "aspectRatio", aspectRatio,
                            "personGeneration", "allow_adult"
                    )
            );
            JsonNode root = postJson(imageModel + ":predict", body);
            JsonNode prediction = root.path("predictions").path(0);
            String base64 = firstText(
                    prediction.path("bytesBase64Encoded"),
                    prediction.path("image").path("bytesBase64Encoded"),
                    prediction.path("imageBytes")
            );
            if (base64 == null || base64.isBlank()) {
                throw new RuntimeException("Gemini image response did not include image bytes");
            }
            return "data:image/png;base64," + base64;
        } catch (Exception ex) {
            throw new RuntimeException("Gemini image generation failed: " + ex.getMessage(), ex);
        }
    }

    private Map<String, Object> generateJsonObject(String prompt) {
        try {
            Map<String, Object> body = Map.of(
                    "contents", List.of(Map.of(
                            "role", "user",
                            "parts", List.of(Map.of("text", prompt))
                    )),
                    "generationConfig", Map.of(
                            "responseMimeType", "application/json",
                            "temperature", 0.7
                    )
            );
            JsonNode root = postJson(textModel + ":generateContent", body);
            String text = root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText();
            if (text == null || text.isBlank()) {
                throw new RuntimeException("Gemini response was empty");
            }
            return objectMapper.readValue(text, new TypeReference<>() {});
        } catch (Exception ex) {
            throw new RuntimeException("Gemini content generation failed: " + ex.getMessage(), ex);
        }
    }

    private JsonNode postJson(String modelAction, Map<String, Object> body) throws Exception {
        String encodedModelAction = URLEncoder.encode(modelAction, StandardCharsets.UTF_8)
                .replace("%3A", ":");
        String url = API_BASE + encodedModelAction + "?key=" + URLEncoder.encode(apiKey, StandardCharsets.UTF_8);
        String json = objectMapper.writeValueAsString(body);
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(60))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            if (response.statusCode() == 429) {
                throw new RuntimeException(
                        "Gemini quota exceeded for model '" + modelAction.replace(":generateContent", "").replace(":predict", "")
                                + "'. On free tier, this project/key may have hit its daily or minute quota. "
                                + "Try again after reset, switch to a lower-cost model like gemini-2.5-flash-lite, "
                                + "or enable billing for the Google Cloud project. Raw response: " + response.body()
                );
            }
            throw new RuntimeException("HTTP " + response.statusCode() + " from Gemini: " + response.body());
        }
        return objectMapper.readTree(response.body());
    }

    private void ensureConfigured() {
        if (!isConfigured()) {
            throw new IllegalStateException("GEMINI_API_KEY is not configured");
        }
    }

    private String firstText(JsonNode... nodes) {
        for (JsonNode node : nodes) {
            if (node != null && node.isTextual() && !node.asText().isBlank()) {
                return node.asText();
            }
        }
        return null;
    }
}
