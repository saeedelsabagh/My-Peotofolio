package com.saeedelsabagh.portfolio.Repository;

import com.saeedelsabagh.portfolio.entity.ProjectSkill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectSkillRepository extends JpaRepository<ProjectSkill, Long> {
    List<ProjectSkill> findByProjectId(Long projectId);
}
