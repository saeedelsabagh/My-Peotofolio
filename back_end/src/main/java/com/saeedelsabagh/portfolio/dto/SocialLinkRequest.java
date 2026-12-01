package com.saeedelsabagh.portfolio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SocialLinkRequest(
        @NotBlank @Size(max = 255) String platform,
        @NotBlank @HttpUrl @Size(max = 500) String url
) {}
