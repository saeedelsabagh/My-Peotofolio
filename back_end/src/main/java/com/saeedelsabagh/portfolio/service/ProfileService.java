package com.saeedelsabagh.portfolio.service;


import com.saeedelsabagh.portfolio.Repository.ProfileRepository;
import com.saeedelsabagh.portfolio.entity.Profile;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final ProfileRepository profileRepository;

    public Profile getProfile() {
        return profileRepository.findAll()
                .stream()
                .findFirst()
                .orElseThrow(() ->
                        new EntityNotFoundException("Profile not found")
                );
    }

    public Profile updateProfile(Profile profile) {

        Profile existingProfile = profileRepository.findAll()
                .stream()
                .findFirst()
                .orElse(null);

        if (existingProfile != null) {
            profile.setId(existingProfile.getId());
        }

        return profileRepository.save(profile);
    }
}

