package com.mindfit.repository;

import com.mindfit.model.Mood;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface MoodRepository extends JpaRepository<Mood, Long> {
    
    /**
     * Find the most recent mood entry
     */
    @Query("SELECT m FROM Mood m ORDER BY m.createdAt DESC LIMIT 1")
    Optional<Mood> findMostRecentMood();
    
    /**
     * Find all moods for a date range
     */
    @Query("SELECT m FROM Mood m WHERE m.createdAt BETWEEN :startDate AND :endDate ORDER BY m.createdAt DESC")
    List<Mood> findMoodsInRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
    
    /**
     * Find average mood for a date range
     */
    @Query("SELECT AVG(m.mood) FROM Mood m WHERE m.createdAt BETWEEN :startDate AND :endDate")
    Double findAverageMoodInRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
    
    /**
     * Count mood entries for a date range
     */
    @Query("SELECT COUNT(m) FROM Mood m WHERE m.createdAt BETWEEN :startDate AND :endDate")
    Long countMoodsInRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
} 