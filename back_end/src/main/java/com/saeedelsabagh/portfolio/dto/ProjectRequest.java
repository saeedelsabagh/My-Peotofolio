package com.saeedelsabagh.portfolio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record ProjectRequest(
        @NotBlank @Size(max = 255) String title,
        @NotBlank @Size(max = 255)
        @Pattern(regexp = "[a-z0-9]+(?:-[a-z0-9]+)*",
                message = "must contain only lowercase letters, digits and single hyphens between words")
        String slug,
        @Size(max = 500) String shortDescription,
        @Size(max = 100_000) String description,
        @Size(max = 16_383) String challenge,
        @Size(max = 100_000) String solution,
        @Size(max = 100_000) String architecture,
        @Size(max = 255) String role,
        @Size(max = 255) String projectType,
        @HttpUrl @Size(max = 255) String liveUrl,
        @Size(max = 255) String liveSiteReason,
        @StoredImageUrl @Size(max = 255) String coverImageUrl,
        Boolean featured,
        @PositiveOrZero Integer displayOrder
) {}
