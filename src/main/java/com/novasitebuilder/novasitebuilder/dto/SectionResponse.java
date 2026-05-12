package com.novasitebuilder.novasitebuilder.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor
public class SectionResponse {
    private String id;
    private String projectId;
    private String sectionType;
    private int sectionOrder;
    private String content;
    private Boolean isVisible;
}
