package com.saeedelsabagh.portfolio.dto;

public record ProjectSummaryResponse(
        Long id, String title, String slug, String shortDescription, String projectType,
        String coverImageUrl, boolean featured, Integer displayOrder,
        String liveUrl, String liveSiteReason, long photoCount
) {}
