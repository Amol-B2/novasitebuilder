package com.novasitebuilder.novasitebuilder.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class GenerateImageRequest {
    @NotBlank
    private String projectId;

    @NotBlank
    private String prompt;

    private String imageType;
    private String sectionId;
}
