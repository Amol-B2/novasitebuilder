package com.novasitebuilder.novasitebuilder.controller;

import com.novasitebuilder.novasitebuilder.dto.GenerateImageRequest;
import com.novasitebuilder.novasitebuilder.service.ImageGenerationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/images")
public class ImageController {

    private final ImageGenerationService imageGenerationService;

    public ImageController(ImageGenerationService imageGenerationService) {
        this.imageGenerationService = imageGenerationService;
    }

    @PostMapping("/generate")
    public ResponseEntity<?> generateImage(
            Authentication auth,
            @Valid @RequestBody GenerateImageRequest request) {
        String userId = auth.getName();
        String imageUrl = imageGenerationService.generateImage(
                userId,
                request.getProjectId(),
                request.getPrompt(),
                request.getImageType() != null ? request.getImageType() : "hero",
                request.getSectionId()
        );
        return ResponseEntity.ok(Map.of("imageUrl", imageUrl));
    }
}
