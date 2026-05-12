package com.novasitebuilder.novasitebuilder.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class ProjectRequest {
    @NotBlank
    private String businessName;

    @NotBlank
    private String industry;

    private List<String> services;

    private String targetAudience;

    private String toneStyle;
}
