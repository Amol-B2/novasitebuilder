package com.novasitebuilder.novasitebuilder.service;

import com.novasitebuilder.novasitebuilder.model.GeneratedImage;
import com.novasitebuilder.novasitebuilder.model.Project;
import com.novasitebuilder.novasitebuilder.model.ProjectSection;
import com.novasitebuilder.novasitebuilder.repository.GeneratedImageRepository;
import com.novasitebuilder.novasitebuilder.repository.ProjectRepository;
import com.novasitebuilder.novasitebuilder.repository.ProjectSectionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ImageGenerationService {

    private final GeneratedImageRepository imageRepository;
    private final ProjectRepository projectRepository;
    private final ProjectSectionRepository sectionRepository;
    private final GeminiService geminiService;

    public ImageGenerationService(GeneratedImageRepository imageRepository,
                                  ProjectRepository projectRepository,
                                  ProjectSectionRepository sectionRepository,
                                  GeminiService geminiService) {
        this.imageRepository = imageRepository;
        this.projectRepository = projectRepository;
        this.sectionRepository = sectionRepository;
        this.geminiService = geminiService;
    }

    @Transactional
    public String generateImage(String userId, String projectId, String prompt, String imageType, String sectionId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        if (!project.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        if (!geminiService.isConfigured()) {
            throw new IllegalStateException("Gemini is not configured. Add GEMINI_API_KEY to the root .env file or deployment environment variables.");
        }

        String imageUrl = geminiService.generateImageDataUrl(
                prompt,
                imageType,
                project.getBusinessName(),
                project.getIndustry()
        );

        GeneratedImage image = GeneratedImage.builder()
                .project(project)
                .prompt(prompt)
                .imageUrl(imageUrl)
                .imageType(imageType)
                .build();

        if (sectionId != null) {
            sectionRepository.findById(sectionId).ifPresent(image::setSection);
        }

        imageRepository.save(image);
        return imageUrl;
    }
}
