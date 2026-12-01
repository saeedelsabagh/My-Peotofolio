package com.saeedelsabagh.portfolio.dto;

public record ProjectImageResponse(
        Long id,
        Long projectId,
        String imageUrl,
        String altText,
        Integer displayOrder
) {}
