package com.saeedelsabagh.portfolio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record ProjectImageRequest(
        @NotNull @Positive Long projectId,
        @NotBlank @HttpUrl @Size(max = 255) String imageUrl,
        @Size(max = 255) String altText,
        @PositiveOrZero Integer displayOrder
) {}
