package com.saeedelsabagh.portfolio.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ProfileRequest(
        @Size(max = 255) String fullName,
        @Size(max = 255) String headline,
        @Size(max = 16_383) String introduction,
        @Size(max = 100_000) String about,
        @Email @Pattern(regexp = "\\S+", message = "must not be blank or contain spaces")
        @Size(max = 254) String email,
        @Size(max = 255) String location,
        @StoredImageUrl @Size(max = 255) String profileImageUrl,
        @HttpUrl @Size(max = 255) String resumeUrl,
        Boolean availableForWork
) {}
