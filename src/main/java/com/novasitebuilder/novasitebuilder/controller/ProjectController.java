package com.novasitebuilder.novasitebuilder.controller;

import com.novasitebuilder.novasitebuilder.dto.*;
import com.novasitebuilder.novasitebuilder.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @PostMapping
    public ResponseEntity<ProjectResponse> createProject(
            Authentication auth,
            @Valid @RequestBody ProjectRequest request) {
        String userId = auth.getName();
        return ResponseEntity.ok(projectService.createProject(userId, request));
    }

    @GetMapping
    public ResponseEntity<List<ProjectResponse>> getUserProjects(Authentication auth) {
        String userId = auth.getName();
        return ResponseEntity.ok(projectService.getUserProjects(userId));
    }

    @GetMapping("/{projectId}")
    public ResponseEntity<ProjectResponse> getProject(
            Authentication auth,
            @PathVariable String projectId) {
        String userId = auth.getName();
        return ResponseEntity.ok(projectService.getProject(userId, projectId));
    }

    @DeleteMapping("/{projectId}")
    public ResponseEntity<Void> deleteProject(
            Authentication auth,
            @PathVariable String projectId) {
        String userId = auth.getName();
        projectService.deleteProject(userId, projectId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{projectId}/theme")
    public ResponseEntity<ProjectResponse> updateTheme(
            Authentication auth,
            @PathVariable String projectId,
            @RequestBody ThemeUpdateRequest request) {
        String userId = auth.getName();
        return ResponseEntity.ok(projectService.updateTheme(userId, projectId, request));
    }

    @PostMapping("/{projectId}/sections/regenerate")
    public ResponseEntity<SectionResponse> regenerateSection(
            Authentication auth,
            @PathVariable String projectId,
            @RequestBody Map<String, String> body) {
        String userId = auth.getName();
        String sectionType = body.get("sectionType");
        return ResponseEntity.ok(projectService.regenerateSection(userId, projectId, sectionType));
    }

    @PostMapping("/{projectId}/sections")
    public ResponseEntity<SectionResponse> addSection(
            Authentication auth,
            @PathVariable String projectId,
            @RequestBody Map<String, String> body) {
        String userId = auth.getName();
        String sectionType = body.get("sectionType");
        return ResponseEntity.ok(projectService.addSection(userId, projectId, sectionType));
    }

    @PutMapping("/sections/{sectionId}")
    public ResponseEntity<SectionResponse> updateSection(
            Authentication auth,
            @PathVariable String sectionId,
            @RequestBody SectionUpdateRequest request) {
        String userId = auth.getName();
        return ResponseEntity.ok(projectService.updateSection(userId, sectionId, request));
    }

    @DeleteMapping("/sections/{sectionId}")
    public ResponseEntity<Void> deleteSection(
            Authentication auth,
            @PathVariable String sectionId) {
        String userId = auth.getName();
        projectService.deleteSection(userId, sectionId);
        return ResponseEntity.noContent().build();
    }
}
