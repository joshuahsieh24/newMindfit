package com.mindfit.controller;

import com.mindfit.model.Workout;
import com.mindfit.model.WorkoutSet;
import com.mindfit.repository.WorkoutRepository;
import com.mindfit.repository.WorkoutSetRepository;
import com.mindfit.dto.WorkoutSetRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = "*")
public class WorkoutController {

    @Autowired
    private WorkoutRepository workoutRepository;

    @Autowired
    private WorkoutSetRepository workoutSetRepository;

    /**
     * Log a new workout set
     * POST /api/v1/log
     */
    @PostMapping("/log")
    public ResponseEntity<Map<String, Object>> logWorkoutSet(@RequestBody WorkoutSetRequest request) {
        try {
            // Find or create workout for today
            LocalDate today = LocalDate.now();
            Optional<Workout> existingWorkout = workoutRepository.findByDate(today);
            
            Workout workout;
            if (existingWorkout.isPresent()) {
                workout = existingWorkout.get();
            } else {
                workout = new Workout(today);
                workout = workoutRepository.save(workout);
            }

            // Create workout set
            WorkoutSet workoutSet = new WorkoutSet(workout, request.getExerciseId(), request.getReps(), request.getWeight());
            workoutSetRepository.save(workoutSet);

            Map<String, Object> response = Map.of(
                "success", true,
                "message", "Workout set logged successfully",
                "workoutId", workout.getId(),
                "setId", workoutSet.getId()
            );

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = Map.of(
                "success", false,
                "error", e.getMessage()
            );
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * Get today's workout
     * GET /api/v1/workout/today
     */
    @GetMapping("/workout/today")
    public ResponseEntity<Map<String, Object>> getTodayWorkout() {
        try {
            LocalDate today = LocalDate.now();
            Optional<Workout> workout = workoutRepository.findByDate(today);
            
            if (workout.isPresent()) {
                List<WorkoutSet> sets = workout.get().getSets();
                
                Map<String, Object> response = Map.of(
                    "success", true,
                    "workout", workout.get(),
                    "sets", sets
                );
                return ResponseEntity.ok(response);
            } else {
                Map<String, Object> response = Map.of(
                    "success", true,
                    "workout", null,
                    "sets", List.of()
                );
                return ResponseEntity.ok(response);
            }
        } catch (Exception e) {
            Map<String, Object> response = Map.of(
                "success", false,
                "error", e.getMessage()
            );
            return ResponseEntity.badRequest().body(response);
        }
    }
} 