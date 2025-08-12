package com.mindfit.controller;

import com.mindfit.model.Mood;
import com.mindfit.repository.MoodRepository;
import com.mindfit.dto.MoodRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = "*")
public class MoodController {

    @Autowired
    private MoodRepository moodRepository;

    /**
     * Log a mood entry
     * POST /api/v1/mood
     */
    @PostMapping("/mood")
    public ResponseEntity<Map<String, Object>> logMood(@RequestBody MoodRequest request) {
        try {
            Mood mood = new Mood();
            mood.setRating(request.getRating());
            mood.setNotes(request.getNotes());
            mood.setCreatedAt(LocalDateTime.now());
            
            moodRepository.save(mood);

            Map<String, Object> response = Map.of(
                "success", true,
                "message", "Mood logged successfully",
                "moodId", mood.getId()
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
     * Get recent mood entries
     * GET /api/v1/mood/recent
     */
    @GetMapping("/mood/recent")
    public ResponseEntity<Map<String, Object>> getRecentMoods() {
        try {
            List<Mood> recentMoods = moodRepository.findTop10ByOrderByCreatedAtDesc();
            
            Map<String, Object> response = Map.of(
                "success", true,
                "moods", recentMoods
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
} 