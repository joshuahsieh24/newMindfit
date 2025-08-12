package com.mindfit.service;

import com.mindfit.dto.WorkoutSetRequest;
import com.mindfit.model.Workout;
import com.mindfit.model.WorkoutSet;
import com.mindfit.repository.WorkoutRepository;
import com.mindfit.repository.WorkoutSetRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
@Transactional
public class WorkoutService {
    
    @Autowired
    private WorkoutRepository workoutRepository;
    
    @Autowired
    private WorkoutSetRepository workoutSetRepository;
    
    /**
     * Log a workout set
     */
    public Map<String, Object> logWorkoutSet(WorkoutSetRequest request) {
        try {
            // Get or create workout for today
            Workout workout = getOrCreateWorkoutForToday();
            
            // Create and save the workout set
            WorkoutSet workoutSet = new WorkoutSet(
                workout,
                request.getExerciseId(),
                request.getReps(),
                request.getWeight()
            );
            
            WorkoutSet savedSet = workoutSetRepository.save(workoutSet);
            
            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("set_id", savedSet.getId());
            response.put("workout_id", workout.getId());
            
            return response;
            
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", e.getMessage());
            return response;
        }
    }
    
    /**
     * Get or create a workout for today
     */
    private Workout getOrCreateWorkoutForToday() {
        LocalDate today = LocalDate.now();
        Optional<Workout> existingWorkout = workoutRepository.findByDate(today);
        
        if (existingWorkout.isPresent()) {
            return existingWorkout.get();
        } else {
            Workout newWorkout = new Workout(today);
            return workoutRepository.save(newWorkout);
        }
    }
    
    /**
     * Get workout by ID
     */
    public Optional<Workout> getWorkoutById(Long id) {
        return workoutRepository.findById(id);
    }
    
    /**
     * Get today's workout
     */
    public Optional<Workout> getTodayWorkout() {
        return workoutRepository.findByDate(LocalDate.now());
    }
    
    /**
     * Get workout by date
     */
    public Optional<Workout> getWorkoutByDate(LocalDate date) {
        return workoutRepository.findByDate(date);
    }
} 