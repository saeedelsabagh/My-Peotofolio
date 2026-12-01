package com.saeedelsabagh.portfolio.dto;

public record ProfileResponse(
        Long id,
        String fullName,
        String headline,
        String introduction,
        String about,
        String email,
        String location,
        String profileImageUrl,
        String resumeUrl,
        boolean availableForWork
) {}
