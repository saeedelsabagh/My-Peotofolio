package com.saeedelsabagh.portfolio.Repository;

import com.saeedelsabagh.portfolio.entity.ProjectImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProjectImageRepository extends JpaRepository<ProjectImage, Long> {
    List<ProjectImage> findByProjectIdOrderByDisplayOrderAsc(
            Long projectId
    );

    interface GalleryPreview {
        Long getProjectId();
        String getFirstImageUrl();
        Long getImageCount();
        Long getCoverMatches();
    }

    @Query(value = """
            SELECT ranked.projectId, ranked.firstImageUrl, ranked.imageCount, ranked.coverMatches
            FROM (
                SELECT i.project_id AS projectId, i.image_url AS firstImageUrl,
                    COUNT(*) OVER (PARTITION BY i.project_id) AS imageCount,
                    SUM(CASE WHEN i.image_url = p.cover_image_url THEN 1 ELSE 0 END)
                        OVER (PARTITION BY i.project_id) AS coverMatches,
                    ROW_NUMBER() OVER (PARTITION BY i.project_id ORDER BY i.display_order, i.id) AS position_in_gallery
                FROM project_images i JOIN projects p ON p.id = i.project_id
            ) ranked
            WHERE ranked.position_in_gallery = 1
            """, nativeQuery = true)
    List<GalleryPreview> findGalleryPreviews();

    @Query(value = """
            SELECT * FROM project_images
            WHERE project_id = :projectId AND (:cover IS NULL OR image_url <> :cover)
            ORDER BY display_order, id
            LIMIT :size OFFSET :offset
            """, nativeQuery = true)
    List<ProjectImage> findGallerySlice(@Param("projectId") Long projectId, @Param("cover") String cover,
            @Param("size") int size, @Param("offset") long offset);

    @Query("select max(image.displayOrder) from ProjectImage image where image.project.id = :projectId")
    Optional<Integer> findMaxDisplayOrderByProjectId(@Param("projectId") Long projectId);
}
