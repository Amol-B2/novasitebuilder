package com.novasitebuilder.novasitebuilder.repository;

import com.novasitebuilder.novasitebuilder.model.GeneratedImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GeneratedImageRepository extends JpaRepository<GeneratedImage, String> {
    List<GeneratedImage> findByProjectId(String projectId);
}
