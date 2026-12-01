package com.saeedelsabagh.portfolio.controller;

import com.saeedelsabagh.portfolio.dto.ProjectRequest;
import com.saeedelsabagh.portfolio.dto.ProjectResponse;
import com.saeedelsabagh.portfolio.dto.ProjectSummaryResponse;
import com.saeedelsabagh.portfolio.entity.Project;
import com.saeedelsabagh.portfolio.service.ProjectImageService;
import com.saeedelsabagh.portfolio.service.ProjectService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import java.net.URI;
import java.time.Duration;
import org.springframework.http.CacheControl;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class ProjectController {
    private final ProjectService projects;
    private final ProjectImageService images;

    static final CacheControl PUBLIC_PROJECT_CACHE = CacheControl.maxAge(Duration.ofSeconds(30)).cachePrivate();

    @GetMapping("/api/projects")
    public ResponseEntity<List<ProjectSummaryResponse>> getProjects() {
        var previews = images.getGalleryPreviews();
        var summary = projects.getAllProjects().stream().map(project -> {
            var gallery = previews.get(project.getId());
            String cover = project.getCoverImageUrl();
            boolean hasCover = cover != null && !cover.isBlank();
            long count = gallery == null ? 0 : gallery.getImageCount();
            if (hasCover && (gallery == null || gallery.getCoverMatches() == 0)) count++;
            if (!hasCover && gallery != null) cover = gallery.getFirstImageUrl();
            return new ProjectSummaryResponse(project.getId(), project.getTitle(), project.getSlug(),
                    project.getShortDescription(), project.getProjectType(), cover,
                    project.isFeatured(), project.getDisplayOrder(), project.getLiveUrl(), project.getLiveSiteReason(), count);
        }).toList();
        return ResponseEntity.ok().cacheControl(PUBLIC_PROJECT_CACHE).body(summary);
    }

    @GetMapping("/api/projects/{slug}")
    public ResponseEntity<ProjectResponse> getProject(@PathVariable String slug,
            @RequestParam(defaultValue = "true") boolean includeImages) {
        var cache = includeImages ? CacheControl.noStore() : PUBLIC_PROJECT_CACHE;
        return ResponseEntity.ok().cacheControl(cache).body(response(projects.getProjectBySlug(slug), includeImages));
    }

    @PostMapping("/api/admin/projects")
    public ResponseEntity<ProjectResponse> createProject(@Valid @RequestBody ProjectRequest request) {
        Project project = projects.createProject(entity(request));
        return ResponseEntity.created(URI.create("/api/projects/" + project.getSlug()))
                .body(response(project, true));
    }

    @PutMapping("/api/admin/projects/{id}")
    public ProjectResponse updateProject(@PathVariable @Positive Long id, @Valid @RequestBody ProjectRequest request) {
        return response(projects.updateProject(id, entity(request)), true);
    }

    @DeleteMapping("/api/admin/projects/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable @Positive Long id) {
        projects.deleteProject(id);
        return ResponseEntity.noContent().build();
    }

    private ProjectResponse response(Project project, boolean includeImages) {
        Long id = project.getId();
        return new ProjectResponse(id, project.getTitle(), project.getSlug(),
                project.getShortDescription(), project.getDescription(), project.getChallenge(),
                project.getSolution(), project.getArchitecture(), project.getRole(), project.getProjectType(),
                project.getLiveUrl(), project.getLiveSiteReason(), project.getCoverImageUrl(), project.isFeatured(), project.getDisplayOrder(),
                includeImages ? images.getProjectImages(id).stream().map(image -> ProjectImageController.response(image, id)).toList() : List.of(),
                projects.getProjectSkills(id));
    }

    private static Project entity(ProjectRequest request) {
        Project project = new Project();
        project.setTitle(request.title());
        project.setSlug(request.slug());
        project.setShortDescription(request.shortDescription());
        project.setDescription(request.description());
        project.setChallenge(request.challenge());
        project.setSolution(request.solution());
        project.setArchitecture(request.architecture());
        project.setRole(request.role());
        project.setProjectType(request.projectType());
        project.setLiveUrl(request.liveUrl());
        project.setLiveSiteReason(request.liveSiteReason());
        project.setCoverImageUrl(request.coverImageUrl());
        project.setFeatured(Boolean.TRUE.equals(request.featured()));
        project.setDisplayOrder(request.displayOrder());
        return project;
    }
}
