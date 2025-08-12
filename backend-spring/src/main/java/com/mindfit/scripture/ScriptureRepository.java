package com.mindfit.scripture;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScriptureRepository extends JpaRepository<Scripture, Long> {
    
    /**
     * Find all scriptures with embeddings
     */
    @Query("SELECT s FROM Scripture s WHERE s.embedding IS NOT NULL")
    List<Scripture> findAllWithEmbeddings();
    
    /**
     * Find scriptures by reference
     */
    List<Scripture> findByReferenceContainingIgnoreCase(String reference);
    
    /**
     * Find random scriptures (for daily boost)
     */
    @Query(value = "SELECT * FROM scriptures WHERE embedding IS NOT NULL ORDER BY RANDOM() LIMIT :limit", nativeQuery = true)
    List<Scripture> findRandomScriptures(@Param("limit") int limit);
} 