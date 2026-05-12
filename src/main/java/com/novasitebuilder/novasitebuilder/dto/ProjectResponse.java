package com.novasitebuilder.novasitebuilder.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
public class ProjectResponse {
    private String id;
    private String name;
    private String businessName;
    private String industry;
    private List<String> services;
    private String targetAudience;
    private String toneStyle;
    private String status;
    private String theme;
    private List<SectionResponse> sections;
    private Instant createdAt;
    private Instant updatedAt;
}
