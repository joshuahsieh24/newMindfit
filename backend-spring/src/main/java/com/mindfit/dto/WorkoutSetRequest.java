package com.mindfit.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;

public class WorkoutSetRequest {
    
    @NotNull(message = "Exercise ID is required")
    private String exerciseId;
    
    @NotNull(message = "Reps is required")
    @Min(value = 1, message = "Reps must be at least 1")
    @Max(value = 1000, message = "Reps cannot exceed 1000")
    private Integer reps;
    
    @NotNull(message = "Weight is required")
    @Min(value = 0, message = "Weight must be non-negative")
    @Max(value = 10000, message = "Weight cannot exceed 10000")
    private Double weight;
    
    private String workoutId; // Optional, will create new workout if not provided
    
    // Constructors
    public WorkoutSetRequest() {}
    
    public WorkoutSetRequest(String exerciseId, Integer reps, Double weight) {
        this.exerciseId = exerciseId;
        this.reps = reps;
        this.weight = weight;
    }
    
    public WorkoutSetRequest(String exerciseId, Integer reps, Double weight, String workoutId) {
        this.exerciseId = exerciseId;
        this.reps = reps;
        this.weight = weight;
        this.workoutId = workoutId;
    }
    
    // Getters and Setters
    public String getExerciseId() {
        return exerciseId;
    }
    
    public void setExerciseId(String exerciseId) {
        this.exerciseId = exerciseId;
    }
    
    public Integer getReps() {
        return reps;
    }
    
    public void setReps(Integer reps) {
        this.reps = reps;
    }
    
    public Double getWeight() {
        return weight;
    }
    
    public void setWeight(Double weight) {
        this.weight = weight;
    }
    
    public String getWorkoutId() {
        return workoutId;
    }
    
    public void setWorkoutId(String workoutId) {
        this.workoutId = workoutId;
    }
} 