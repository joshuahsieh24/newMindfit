package com.mindfit.photo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProgressPhotoRepository extends JpaRepository<ProgressPhoto, UUID> {
    
    /**
     * Find all photos for a specific user
     */
    List<ProgressPhoto> findByUserIdOrderByTakenAtDesc(UUID userId);
    
    /**
     * Find photos for a user within a date range
     */
    List<ProgressPhoto> findByUserIdAndTakenAtBetweenOrderByTakenAtDesc(
        UUID userId, 
        java.time.LocalDateTime startDate, 
        java.time.LocalDateTime endDate
    );
    
    /**
     * Count photos for a user
     */
    Long countByUserId(UUID userId);
    
    /**
     * Find the most recent photo for a user
     */
    ProgressPhoto findFirstByUserIdOrderByTakenAtDesc(UUID userId);
} 