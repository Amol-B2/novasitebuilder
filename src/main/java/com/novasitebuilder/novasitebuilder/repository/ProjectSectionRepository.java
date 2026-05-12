package com.novasitebuilder.novasitebuilder.repository;

import com.novasitebuilder.novasitebuilder.model.ProjectSection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectSectionRepository extends JpaRepository<ProjectSection, String> {
    List<ProjectSection> findByProjectIdOrderBySectionOrderAsc(String projectId);
    List<ProjectSection> findByProjectIdAndIsVisibleTrueOrderBySectionOrderAsc(String projectId);
    Optional<ProjectSection> findByProjectIdAndSectionType(String projectId, String sectionType);
    void deleteByProjectId(String projectId);
}
