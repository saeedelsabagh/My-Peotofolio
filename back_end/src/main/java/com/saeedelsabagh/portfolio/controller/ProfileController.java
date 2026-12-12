package com.saeedelsabagh.portfolio.controller;

import com.saeedelsabagh.portfolio.dto.ProfileRequest;
import com.saeedelsabagh.portfolio.dto.ProfileResponse;
import com.saeedelsabagh.portfolio.entity.Profile;
import com.saeedelsabagh.portfolio.service.ProfileImageService;
import com.saeedelsabagh.portfolio.service.ProfileService;
import jakarta.validation.Valid;
import java.io.IOException;
import java.time.Duration;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequiredArgsConstructor
public class ProfileController {
    private final ProfileService service;
    private final ProfileImageService images;

    @GetMapping("/api/profile")
    public ProfileResponse getProfile() {
        return response(service.getProfile());
    }

    @PutMapping("/api/admin/profile")
    public ProfileResponse updateProfile(@Valid @RequestBody ProfileRequest request) {
        Profile profile = new Profile();
        profile.setFullName(request.fullName());
        profile.setHeadline(request.headline());
        profile.setIntroduction(request.introduction());
        profile.setAbout(request.about());
        profile.setEmail(request.email());
        profile.setLocation(request.location());
        profile.setProfileImageUrl(request.profileImageUrl());
        profile.setResumeUrl(request.resumeUrl());
        if (request.availableForWork() != null) {
            profile.setAvailableForWork(request.availableForWork());
        }
        return response(service.updateProfile(profile));
    }

    @PostMapping(path = "/api/admin/profile/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProfileResponse uploadImage(@RequestParam("file") MultipartFile file) throws IOException {
        return response(images.upload(file));
    }

    @GetMapping("/uploads/profile/{fileName}")
    public ResponseEntity<Resource> imageFile(@PathVariable String fileName) {
        return ProjectImageController.imageResponse(images.getImageFile(fileName),
                CacheControl.maxAge(Duration.ofMinutes(3)).cachePublic());
    }

    private static ProfileResponse response(Profile profile) {
        return new ProfileResponse(profile.getId(), profile.getFullName(), profile.getHeadline(),
                profile.getIntroduction(), profile.getAbout(), profile.getEmail(), profile.getLocation(),
                profile.getProfileImageUrl(), profile.getResumeUrl(), profile.isAvailableForWork());
    }
}
