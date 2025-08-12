package com.mindfit.service;

import com.mindfit.dto.MoodRequest;
import com.mindfit.model.Mood;
import com.mindfit.repository.MoodRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
@Transactional
public class MoodService {
    
    @Autowired
    private MoodRepository moodRepository;
    
    /**
     * Log a mood entry
     */
    public Map<String, Object> logMood(MoodRequest request) {
        try {
            // Validate mood scale
            if (request.getMood() < 1 || request.getMood() > 5) {
                Map<String, Object> response = new HashMap<>();
                response.put("status", "error");
                response.put("message", "Mood must be between 1 and 5");
                return response;
            }
            
            // Create and save the mood entry
            Mood mood = new Mood(request.getMood(), request.getNote());
            Mood savedMood = moodRepository.save(mood);
            
            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("mood_id", savedMood.getId());
            
            return response;
            
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", e.getMessage());
            return response;
        }
    }
    
    /**
     * Get the most recent mood
     */
    public Optional<Mood> getMostRecentMood() {
        return moodRepository.findMostRecentMood();
    }
    
    /**
     * Get average mood for a date range
     */
    public Double getAverageMoodInRange(LocalDateTime startDate, LocalDateTime endDate) {
        return moodRepository.findAverageMoodInRange(startDate, endDate);
    }
    
    /**
     * Get mood count for a date range
     */
    public Long getMoodCountInRange(LocalDateTime startDate, LocalDateTime endDate) {
        return moodRepository.countMoodsInRange(startDate, endDate);
    }
    
    /**
     * Get all moods for a date range
     */
    public java.util.List<Mood> getMoodsInRange(LocalDateTime startDate, LocalDateTime endDate) {
        return moodRepository.findMoodsInRange(startDate, endDate);
    }
} 