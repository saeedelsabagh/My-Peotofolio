package com.saeedelsabagh.portfolio.dto;

import java.util.List;

public record ProjectResponse(
        Long id,
        String title,
        String slug,
        String shortDescription,
        String description,
        String challenge,
        String solution,
        String architecture,
        String role,
        String projectType,
        String liveUrl,
        String liveSiteReason,
        String coverImageUrl,
        boolean featured,
        Integer displayOrder,
        List<ProjectImageResponse> images,
        List<SkillResponse> skills
) {}
