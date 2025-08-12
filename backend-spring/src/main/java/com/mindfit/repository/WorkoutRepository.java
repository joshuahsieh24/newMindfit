package com.mindfit.repository;

import com.mindfit.model.Workout;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface WorkoutRepository extends JpaRepository<Workout, Long> {
    
    /**
     * Find workout by date
     */
    Optional<Workout> findByDate(LocalDate date);
    
    /**
     * Find all workouts for a date range
     */
    List<Workout> findByDateBetweenOrderByDateDesc(LocalDate startDate, LocalDate endDate);
    
    /**
     * Find the most recent workout
     */
    @Query("SELECT w FROM Workout w ORDER BY w.date DESC LIMIT 1")
    Optional<Workout> findMostRecentWorkout();
    
    /**
     * Count workouts in a date range
     */
    @Query("SELECT COUNT(w) FROM Workout w WHERE w.date BETWEEN :startDate AND :endDate")
    Long countWorkoutsInRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
} 