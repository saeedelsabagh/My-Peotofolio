package com.saeedelsabagh.portfolio.service;

import com.saeedelsabagh.portfolio.entity.Profile;
import jakarta.persistence.EntityNotFoundException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.util.UUID;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

@Service
@Slf4j
public class ProfileImageService {
    private static final String URL_PREFIX = "/uploads/profile/";

    private final ProfileService profiles;
    private final Path directory;

    public ProfileImageService(ProfileService profiles,
            @Value("${portfolio.upload.profile-directory}") String directory) {
        if (directory.isBlank()) throw new IllegalArgumentException("Profile upload directory must not be blank");
        this.profiles = profiles;
        this.directory = Path.of(directory).toAbsolutePath().normalize();
    }

    @Transactional(rollbackFor = IOException.class)
    public Profile upload(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) throw new IllegalArgumentException("Image is required");

        Profile profile = profiles.getProfile();
        String name = UUID.randomUUID() + ImageFileTypes.extension(file);
        Path previous = managedFile(profile.getProfileImageUrl());
        Path uploaded = directory.resolve(name);
        Files.createDirectories(directory);

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status == STATUS_COMMITTED) deleteIfPresent(previous);
                else if (status == STATUS_ROLLED_BACK) deleteIfPresent(uploaded);
            }
        });

        file.transferTo(uploaded);
        profile.setProfileImageUrl(URL_PREFIX + name);
        return profile;
    }

    public Path getImageFile(String name) {
        if (!ImageFileTypes.UPLOADED_FILE_NAME.matcher(name).matches()) {
            throw new EntityNotFoundException("Image not found");
        }
        Path file = directory.resolve(name);
        if (!Files.isRegularFile(file, LinkOption.NOFOLLOW_LINKS)) {
            throw new EntityNotFoundException("Image not found");
        }
        return file;
    }

    private Path managedFile(String url) {
        if (url == null || !url.startsWith(URL_PREFIX)) return null;
        String name = url.substring(URL_PREFIX.length());
        return ImageFileTypes.UPLOADED_FILE_NAME.matcher(name).matches() ? directory.resolve(name) : null;
    }

    private void deleteIfPresent(Path file) {
        if (file == null) return;
        try {
            Files.deleteIfExists(file);
        } catch (IOException ex) {
            log.warn("Could not delete profile image {}", file.getFileName(), ex);
        }
    }
}
