package com.saeedelsabagh.portfolio.controller;

import com.saeedelsabagh.portfolio.dto.ProjectImageResponse;
import com.saeedelsabagh.portfolio.entity.ProjectImage;
import com.saeedelsabagh.portfolio.service.ProjectImageService;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Min;
import java.time.Duration;
import org.springframework.http.CacheControl;
import java.io.IOException;
import java.net.URI;
import java.nio.file.Path;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequiredArgsConstructor
public class ProjectImageController {
    private final ProjectImageService images;

    @GetMapping(path = "/api/projects/{projectId}/images", params = "!page")
    public List<ProjectImageResponse> getImages(@PathVariable @Positive Long projectId) {
        return images.getProjectImages(projectId).stream()
                .map(image -> response(image, projectId))
                .toList();
    }

    @GetMapping(path = "/api/projects/{projectId}/images", params = "page")
    public ResponseEntity<ProjectImageService.GalleryPage> getImagePage(
            @PathVariable @Positive Long projectId, @RequestParam @Min(0) int page) {
        return ResponseEntity.ok().cacheControl(ProjectController.PUBLIC_PROJECT_CACHE)
                .body(images.getGalleryPage(projectId, page, 6));
    }

    @PostMapping(path = "/api/admin/projects/{projectId}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProjectImageResponse> addImage(
            @PathVariable @Positive Long projectId, @RequestParam("file") MultipartFile file
    ) throws IOException {
        ProjectImage image = images.addImage(projectId, file);
        return ResponseEntity.created(URI.create(image.getImageUrl())).body(response(image, projectId));
    }

    @DeleteMapping("/api/admin/project-images/{imageId}")
    public ResponseEntity<Void> deleteImage(@PathVariable @Positive Long imageId) throws IOException {
        images.deleteImage(imageId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/uploads/projects/{fileName}")
    public ResponseEntity<Resource> imageFile(@PathVariable String fileName) {
        return imageResponse(images.getImageFile(fileName), CacheControl.maxAge(Duration.ofDays(30)).cachePublic().immutable());
    }

    static ResponseEntity<Resource> imageResponse(Path file) {
        return imageResponse(file, CacheControl.noCache());
    }

    private static ResponseEntity<Resource> imageResponse(Path file, CacheControl cache) {
        String fileName = file.getFileName().toString();
        MediaType type = fileName.endsWith(".png") ? MediaType.IMAGE_PNG
                : fileName.endsWith(".jpg") ? MediaType.IMAGE_JPEG : MediaType.valueOf("image/webp");
        return ResponseEntity.ok().cacheControl(cache).contentType(type).body(new FileSystemResource(file));
    }

    static ProjectImageResponse response(ProjectImage image, Long projectId) {
        return new ProjectImageResponse(image.getId(), projectId, image.getImageUrl(),
                image.getAltText(), image.getDisplayOrder());
    }
}
