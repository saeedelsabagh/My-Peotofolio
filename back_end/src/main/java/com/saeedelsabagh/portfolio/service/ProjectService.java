package com.saeedelsabagh.portfolio.service;


import com.saeedelsabagh.portfolio.Repository.ProjectImageRepository;
import com.saeedelsabagh.portfolio.Repository.ProjectRepository;
import com.saeedelsabagh.portfolio.Repository.ProjectSkillRepository;
import com.saeedelsabagh.portfolio.dto.SkillResponse;
import com.saeedelsabagh.portfolio.entity.Project;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectImageRepository projectImageRepository;
    private final ProjectSkillRepository projectSkillRepository;
    private final ProjectImageService projectImageService;

    // Get all projects
    @Transactional(readOnly = true)
    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }

    // Get project by slug
    @Transactional(readOnly = true)
    public Project getProjectBySlug(String slug) {
        return projectRepository.findBySlug(slug)
                .orElseThrow(() ->
                        new EntityNotFoundException("Project not found")
                );
    }

    @Transactional(readOnly = true)
    public List<SkillResponse> getProjectSkills(Long projectId) {
        return projectSkillRepository.findByProjectId(projectId).stream()
                .map(link -> new SkillResponse(link.getSkill().getId(), link.getSkill().getName()))
                .toList();
    }

    // Create project
    public Project createProject(Project project) {

        validateProject(project);

        if (projectRepository.findBySlug(project.getSlug()).isPresent()) {
            throw new IllegalArgumentException("Slug already exists");
        }

        project.setId(null);

        return projectRepository.save(project);
    }

    // Update project
    public Project updateProject(Long id, Project project) {

        Project existingProject = projectRepository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException("Project not found")
                );

        validateProject(project);

        if (projectRepository.existsBySlugAndIdNot(project.getSlug(), id)) {
            throw new IllegalArgumentException("Slug already exists");
        }

        project.setId(existingProject.getId());

        return projectRepository.save(project);
    }

    // Delete project
    public void deleteProject(Long id) {

        Project project = projectRepository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException("Project not found")
                );

        projectSkillRepository.deleteAll(
                projectSkillRepository.findByProjectId(id)
        );

        var projectImages = projectImageRepository.findByProjectIdOrderByDisplayOrderAsc(id);
        projectImageRepository.deleteAll(projectImages);
        projectRepository.delete(project);
        projectImageService.deleteFilesAfterCommit(projectImages);
    }

    // Validate project data
    private void validateProject(Project project) {

        if (project.getTitle() == null || project.getTitle().isBlank()) {
            throw new IllegalArgumentException("Project title is required");
        }

        if (project.getSlug() == null || project.getSlug().isBlank()) {
            throw new IllegalArgumentException("Project slug is required");
        }

        if (project.getShortDescription() == null ||
                project.getShortDescription().isBlank()) {
            throw new IllegalArgumentException("Short description is required");
        }

        if (project.getDescription() == null ||
                project.getDescription().isBlank()) {
            throw new IllegalArgumentException("Project description is required");
        }
    }
}

