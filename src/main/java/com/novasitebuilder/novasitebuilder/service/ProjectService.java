package com.novasitebuilder.novasitebuilder.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.novasitebuilder.novasitebuilder.dto.*;
import com.novasitebuilder.novasitebuilder.model.Project;
import com.novasitebuilder.novasitebuilder.model.ProjectSection;
import com.novasitebuilder.novasitebuilder.repository.ProjectRepository;
import com.novasitebuilder.novasitebuilder.repository.ProjectSectionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectSectionRepository sectionRepository;
    private final ContentGenerationService contentGenerationService;
    private final ObjectMapper objectMapper;

    public ProjectService(ProjectRepository projectRepository,
                          ProjectSectionRepository sectionRepository,
                          ContentGenerationService contentGenerationService,
                          ObjectMapper objectMapper) {
        this.projectRepository = projectRepository;
        this.sectionRepository = sectionRepository;
        this.contentGenerationService = contentGenerationService;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public ProjectResponse createProject(String userId, ProjectRequest request) {
        List<String> services = safeServices(request.getServices());
        String targetAudience = safeText(request.getTargetAudience(), "customers");
        String toneStyle = safeText(request.getToneStyle(), "professional");

        Project project = Project.builder()
                .userId(userId)
                .name(request.getBusinessName())
                .businessName(request.getBusinessName())
                .industry(request.getIndustry())
                .services(services)
                .targetAudience(targetAudience)
                .toneStyle(toneStyle)
                .status("draft")
                .build();

        Map<String, Object> website = contentGenerationService.generateWebsiteContent(
                request.getBusinessName(),
                request.getIndustry(),
                services,
                targetAudience,
                toneStyle
        );

        Map<String, Object> theme = extractTheme(website);
        project.setTheme(contentGenerationService.toJson(theme));

        project = projectRepository.save(project);

        generateAllSections(project, website);

        project.setStatus("generated");
        project = projectRepository.save(project);

        return toResponse(project);
    }

    @SuppressWarnings("unchecked")
    private void generateAllSections(Project project, Map<String, Object> website) {
        Object rawSections = website.get("sections");
        if (!(rawSections instanceof List<?> sections) || sections.isEmpty()) {
            throw new RuntimeException("Gemini website response did not include sections");
        }

        List<Map<String, Object>> sectionData = sections.stream()
                .filter(Map.class::isInstance)
                .map(item -> (Map<String, Object>) item)
                .sorted(Comparator.comparingInt(this::extractSectionOrder))
                .toList();

        for (Map<String, Object> data : sectionData) {
            String sectionType = String.valueOf(data.get("section_type"));
            int sectionOrder = extractSectionOrder(data);
            Object content = data.get("content");
            if (!(content instanceof Map<?, ?> contentMap)) {
                throw new RuntimeException("Gemini section response is missing content for " + sectionType);
            }
            ProjectSection section = ProjectSection.builder()
                    .project(project)
                    .sectionType(sectionType)
                    .sectionOrder(sectionOrder)
                    .content(contentGenerationService.toJson((Map<String, Object>) contentMap))
                    .isVisible(true)
                    .build();
            sectionRepository.save(section);
        }
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> extractTheme(Map<String, Object> website) {
        Object theme = website.get("theme");
        if (!(theme instanceof Map<?, ?> themeMap)) {
            throw new RuntimeException("Gemini website response did not include theme");
        }
        return (Map<String, Object>) themeMap;
    }

    private int extractSectionOrder(Map<String, Object> section) {
        Object value = section.get("section_order");
        if (value instanceof Number number) {
            return number.intValue();
        }
        if (value instanceof String text) {
            return Integer.parseInt(text);
        }
        return 0;
    }

    public List<ProjectResponse> getUserProjects(String userId) {
        return projectRepository.findByUserIdOrderByUpdatedAtDesc(userId)
                .stream()
                .map(this::toResponseWithoutSections)
                .toList();
    }

    public ProjectResponse getProject(String userId, String projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        if (!project.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        return toResponse(project);
    }

    @Transactional
    public void deleteProject(String userId, String projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        if (!project.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        projectRepository.delete(project);
    }

    @Transactional
    public ProjectResponse updateTheme(String userId, String projectId, ThemeUpdateRequest request) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        if (!project.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        project.setTheme(request.getTheme());
        project = projectRepository.save(project);
        return toResponseWithoutSections(project);
    }

    @Transactional
    public SectionResponse regenerateSection(String userId, String projectId, String sectionType) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        if (!project.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        Map<String, Object> content = generateSectionContent(sectionType, project);
        String jsonContent = contentGenerationService.toJson(content);

        ProjectSection section = sectionRepository.findByProjectIdAndSectionType(projectId, sectionType)
                .orElse(null);

        if (section != null) {
            section.setContent(jsonContent);
            section = sectionRepository.save(section);
        } else {
            List<ProjectSection> existing = sectionRepository.findByProjectIdOrderBySectionOrderAsc(projectId);
            int maxOrder = existing.stream().mapToInt(ProjectSection::getSectionOrder).max().orElse(-1);
            section = ProjectSection.builder()
                    .project(project)
                    .sectionType(sectionType)
                    .sectionOrder(maxOrder + 1)
                    .content(jsonContent)
                    .isVisible(true)
                    .build();
            section = sectionRepository.save(section);
        }

        return toSectionResponse(section);
    }

    @Transactional
    public SectionResponse updateSection(String userId, String sectionId, SectionUpdateRequest request) {
        ProjectSection section = sectionRepository.findById(sectionId)
                .orElseThrow(() -> new RuntimeException("Section not found"));
        Project project = section.getProject();
        if (!project.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        if (request.getContent() != null) section.setContent(request.getContent());
        if (request.getIsVisible() != null) section.setIsVisible(request.getIsVisible());
        if (request.getSectionOrder() != null) section.setSectionOrder(request.getSectionOrder());

        section = sectionRepository.save(section);
        return toSectionResponse(section);
    }

    @Transactional
    public SectionResponse addSection(String userId, String projectId, String sectionType) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        if (!project.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        Map<String, Object> content = generateSectionContent(sectionType, project);
        String jsonContent = contentGenerationService.toJson(content);

        List<ProjectSection> existing = sectionRepository.findByProjectIdOrderBySectionOrderAsc(projectId);
        int maxOrder = existing.stream().mapToInt(ProjectSection::getSectionOrder).max().orElse(-1);

        ProjectSection section = ProjectSection.builder()
                .project(project)
                .sectionType(sectionType)
                .sectionOrder(maxOrder + 1)
                .content(jsonContent)
                .isVisible(true)
                .build();
        section = sectionRepository.save(section);
        return toSectionResponse(section);
    }

    @Transactional
    public void deleteSection(String userId, String sectionId) {
        ProjectSection section = sectionRepository.findById(sectionId)
                .orElseThrow(() -> new RuntimeException("Section not found"));
        if (!section.getProject().getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        sectionRepository.delete(section);
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> generateSectionContent(String sectionType, Project project) {
        List<String> services = project.getServices() != null ? project.getServices() : List.of();
        return switch (sectionType) {
            case "hero" -> contentGenerationService.generateHeroContent(
                    project.getBusinessName(), project.getIndustry(), services,
                    project.getTargetAudience(), project.getToneStyle());
            case "about" -> contentGenerationService.generateAboutContent(
                    project.getBusinessName(), project.getIndustry(),
                    project.getTargetAudience(), project.getToneStyle());
            case "services" -> contentGenerationService.generateServicesContent(
                    project.getBusinessName(), project.getIndustry(), services,
                    project.getTargetAudience(), project.getToneStyle());
            case "faq" -> contentGenerationService.generateFAQContent(
                    project.getBusinessName(), project.getIndustry(), services,
                    project.getTargetAudience(), project.getToneStyle());
            case "cta" -> contentGenerationService.generateCTAContent(
                    project.getBusinessName(), project.getIndustry(), project.getTargetAudience(), project.getToneStyle());
            case "testimonials" -> contentGenerationService.generateTestimonialsContent(
                    project.getBusinessName(), project.getIndustry(), project.getTargetAudience(), project.getToneStyle());
            case "contact" -> contentGenerationService.generateContactContent(
                    project.getBusinessName(), project.getIndustry(), project.getTargetAudience(), project.getToneStyle());
            case "seo" -> contentGenerationService.generateSEOContent(
                    project.getBusinessName(), project.getIndustry(), services, project.getTargetAudience(), project.getToneStyle());
            default -> Map.of("title", "New Section", "content", "Edit this section");
        };
    }

    private ProjectResponse toResponse(Project project) {
        List<SectionResponse> sections = sectionRepository
                .findByProjectIdOrderBySectionOrderAsc(project.getId())
                .stream()
                .map(this::toSectionResponse)
                .toList();

        return ProjectResponse.builder()
                .id(project.getId())
                .name(project.getName())
                .businessName(project.getBusinessName())
                .industry(project.getIndustry())
                .services(safeServices(project.getServices()))
                .targetAudience(project.getTargetAudience())
                .toneStyle(project.getToneStyle())
                .status(project.getStatus())
                .theme(project.getTheme())
                .sections(sections)
                .createdAt(project.getCreatedAt())
                .updatedAt(project.getUpdatedAt())
                .build();
    }

    private ProjectResponse toResponseWithoutSections(Project project) {
        return ProjectResponse.builder()
                .id(project.getId())
                .name(project.getName())
                .businessName(project.getBusinessName())
                .industry(project.getIndustry())
                .services(safeServices(project.getServices()))
                .targetAudience(project.getTargetAudience())
                .toneStyle(project.getToneStyle())
                .status(project.getStatus())
                .theme(project.getTheme())
                .sections(Collections.emptyList())
                .createdAt(project.getCreatedAt())
                .updatedAt(project.getUpdatedAt())
                .build();
    }

    private List<String> safeServices(List<String> services) {
        return services != null ? services : Collections.emptyList();
    }

    private String safeText(String value, String fallback) {
        return value != null && !value.isBlank() ? value : fallback;
    }

    private SectionResponse toSectionResponse(ProjectSection section) {
        return SectionResponse.builder()
                .id(section.getId())
                .projectId(section.getProject().getId())
                .sectionType(section.getSectionType())
                .sectionOrder(section.getSectionOrder())
                .content(section.getContent())
                .isVisible(section.getIsVisible())
                .build();
    }
}
