package com.mindfit.repository;

import com.mindfit.model.WorkoutSet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkoutSetRepository extends JpaRepository<WorkoutSet, Long> {
    
    /**
     * Find all sets for a specific workout
     */
    List<WorkoutSet> findByWorkoutIdOrderByCreatedAtAsc(Long workoutId);
    
    /**
     * Find all sets for a specific exercise
     */
    List<WorkoutSet> findByExerciseIdOrderByCreatedAtDesc(String exerciseId);
    
    /**
     * Find the most recent set for an exercise
     */
    @Query("SELECT ws FROM WorkoutSet ws WHERE ws.exerciseId = :exerciseId ORDER BY ws.createdAt DESC LIMIT 1")
    WorkoutSet findMostRecentSetForExercise(@Param("exerciseId") String exerciseId);
    
    /**
     * Count sets for an exercise
     */
    @Query("SELECT COUNT(ws) FROM WorkoutSet ws WHERE ws.exerciseId = :exerciseId")
    Long countSetsForExercise(@Param("exerciseId") String exerciseId);
} 