package com.saeedelsabagh.portfolio.service;

import com.saeedelsabagh.portfolio.Repository.ProjectImageRepository;
import com.saeedelsabagh.portfolio.Repository.ProjectRepository;
import com.saeedelsabagh.portfolio.entity.Project;
import com.saeedelsabagh.portfolio.dto.ProjectImageResponse;
import com.saeedelsabagh.portfolio.entity.ProjectImage;
import jakarta.persistence.EntityNotFoundException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.LinkOption;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.UUID;

@Service
@Transactional
@Slf4j
public class ProjectImageService {
    private static final String UPLOAD_URL_PREFIX = "/uploads/projects/";

    private final ProjectImageRepository projectImageRepository;
    private final ProjectRepository projectRepository;

    private final Path uploadPath;

    public ProjectImageService(
            ProjectImageRepository projectImageRepository,
            ProjectRepository projectRepository,
            @Value("${portfolio.upload.projects-directory}") String uploadDirectory
    ) {
        if (uploadDirectory.isBlank()) {
            throw new IllegalArgumentException("Project upload directory must not be blank");
        }

        this.projectImageRepository = projectImageRepository;
        this.projectRepository = projectRepository;
        this.uploadPath = Path.of(uploadDirectory).toAbsolutePath().normalize();
    }

    public record GalleryPage(List<ProjectImageResponse> images, boolean hasMore) {}

    @Transactional(readOnly = true)
    public Map<Long, ProjectImageRepository.GalleryPreview> getGalleryPreviews() {
        return projectImageRepository.findGalleryPreviews().stream().collect(Collectors.toMap(
                ProjectImageRepository.GalleryPreview::getProjectId, preview -> preview));
    }

    @Transactional(readOnly = true)
    public GalleryPage getGalleryPage(Long projectId, int page, int pageSize) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("Project not found"));
        String cover = project.getCoverImageUrl();
        if (cover != null && cover.isBlank()) cover = null;
        boolean addCover = cover != null && page == 0;
        int available = pageSize - (addCover ? 1 : 0);
        long offset = Math.max(0, (long) page * pageSize - (cover == null ? 0 : 1));
        List<ProjectImage> slice = projectImageRepository.findGallerySlice(projectId, cover, available + 1, offset);
        List<ProjectImageResponse> result = new ArrayList<>();
        if (addCover) result.add(new ProjectImageResponse(null, projectId, cover, "Project preview", null));
        slice.stream().limit(available).map(image -> new ProjectImageResponse(
                image.getId(), projectId, image.getImageUrl(), image.getAltText(), image.getDisplayOrder()))
                .forEach(result::add);
        return new GalleryPage(result, slice.size() > available);
    }

    // Get project images
    @Transactional(readOnly = true)
    public List<ProjectImage> getProjectImages(Long projectId) {

        if (!projectRepository.existsById(projectId)) {
            throw new EntityNotFoundException("Project not found");
        }

        return projectImageRepository
                .findByProjectIdOrderByDisplayOrderAsc(projectId);
    }

    @Transactional(readOnly = true)
    public Path getImageFile(String fileName) {
        if (!ImageFileTypes.UPLOADED_FILE_NAME.matcher(fileName).matches()) {
            throw new EntityNotFoundException("Image not found");
        }
        Path file = uploadPath.resolve(fileName);
        if (!Files.isRegularFile(file, LinkOption.NOFOLLOW_LINKS)) {
            throw new EntityNotFoundException("Image not found");
        }
        return file;
    }

    // Upload image
    public ProjectImage addImage(Long projectId, MultipartFile file)
            throws IOException {

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() ->
                        new EntityNotFoundException("Project not found")
                );

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Image is required");
        }

        String extension = ImageFileTypes.extension(file);

        Files.createDirectories(uploadPath);

        String fileName = UUID.randomUUID() + extension;
        Path filePath = uploadPath.resolve(fileName).normalize();

        if (!filePath.startsWith(uploadPath)) {
            throw new IllegalArgumentException("Invalid file path");
        }

        try {
            file.transferTo(filePath);

            ProjectImage image = new ProjectImage();
            image.setProject(project);
            image.setImageUrl(UPLOAD_URL_PREFIX + fileName);

            int nextOrder = projectImageRepository
                    .findMaxDisplayOrderByProjectId(projectId)
                    .orElse(0) + 1;

            image.setDisplayOrder(nextOrder);

            return projectImageRepository.save(image);

        } catch (Exception ex) {
            Files.deleteIfExists(filePath);
            throw ex;
        }
    }

    // Delete image
    public void deleteImage(Long imageId) throws IOException {

        ProjectImage image = projectImageRepository.findById(imageId)
                .orElseThrow(() ->
                        new EntityNotFoundException("Image not found")
                );

        String fileName = Paths.get(image.getImageUrl())
                .getFileName().toString();

        Path filePath = uploadPath.resolve(fileName).normalize();

        if (!filePath.startsWith(uploadPath)) {
            throw new IllegalArgumentException("Invalid file path");
        }

        projectImageRepository.delete(image);

        try {
            Files.deleteIfExists(filePath);
        } catch (IOException ex) {
            throw new IllegalStateException(
                    "Image record deleted, but file deletion failed", ex
            );
        }
    }

    public void deleteFilesAfterCommit(List<ProjectImage> images) {
        List<Path> files = images.stream()
                .map(ProjectImage::getImageUrl)
                .filter(url -> url != null && url.startsWith(UPLOAD_URL_PREFIX))
                .map(url -> url.substring(UPLOAD_URL_PREFIX.length()))
                .filter(name -> ImageFileTypes.UPLOADED_FILE_NAME.matcher(name).matches())
                .map(uploadPath::resolve)
                .distinct()
                .toList();

        if (files.isEmpty()) {
            return;
        }

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                for (Path file : files) {
                    try {
                        Files.deleteIfExists(file);
                    } catch (IOException ex) {
                        log.warn("Could not delete project image file {}", file.getFileName(), ex);
                    }
                }
            }
        });
    }

}
