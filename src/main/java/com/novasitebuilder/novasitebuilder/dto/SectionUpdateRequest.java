package com.novasitebuilder.novasitebuilder.dto;

import lombok.Data;

@Data
public class SectionUpdateRequest {
    private String content;
    private Boolean isVisible;
    private Integer sectionOrder;
}
