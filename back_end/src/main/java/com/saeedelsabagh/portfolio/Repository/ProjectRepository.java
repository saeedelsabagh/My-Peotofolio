package com.saeedelsabagh.portfolio.Repository;

import com.saeedelsabagh.portfolio.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    Optional<Project> findBySlug(String slug);
    boolean existsBySlugAndIdNot(String slug, Long id);

    List<Project> findByFeaturedTrueOrderByDisplayOrderAsc();
}
