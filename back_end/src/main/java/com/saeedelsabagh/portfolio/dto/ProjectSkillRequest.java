package com.saeedelsabagh.portfolio.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ProjectSkillRequest(
        @NotNull @Positive Long projectId,
        @NotNull @Positive Long skillId
) {}
