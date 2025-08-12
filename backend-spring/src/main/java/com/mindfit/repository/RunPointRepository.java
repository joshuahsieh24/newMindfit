package com.mindfit.repository;

import com.mindfit.model.RunPoint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface RunPointRepository extends JpaRepository<RunPoint, UUID> {
    
    /**
     * Find all points for a specific run
     */
    List<RunPoint> findByRunIdOrderByRecordedAtAsc(UUID runId);
} 