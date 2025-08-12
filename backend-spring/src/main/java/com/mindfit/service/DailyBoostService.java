package com.mindfit.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mindfit.scripture.Scripture;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DailyBoostService {
    
    @Autowired
    private VerseFinderService verseFinderService;
    
    @Autowired
    private OpenAIService openAIService;
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    /**
     * Generate a daily boost message
     */
    public Map<String, Object> generateDailyBoost(String topic) {
        try {
            // Find the best verse for the topic
            List<Scripture> bestVerses = verseFinderService.findBestVerses(topic, 1);
            
            if (bestVerses.isEmpty()) {
                return createFallbackResponse();
            }
            
            Scripture selectedVerse = bestVerses.get(0);
            
            // Generate uplifting message using GPT
            String prompt = String.format(
                "Write one uplifting paragraph (max 80 words) that blends this Bible verse with the topic '%s'. " +
                "Make it encouraging and faith-based. Verse: %s - %s",
                topic, selectedVerse.getReference(), selectedVerse.getText()
            );
            
            String message = openAIService.generateCompletion(prompt);
            
            // Create response
            Map<String, Object> response = new HashMap<>();
            response.put("title", "Daily Boost");
            response.put("verse", selectedVerse.getReference());
            response.put("message", message.trim());
            
            return response;
            
        } catch (Exception e) {
            return createFallbackResponse();
        }
    }
    
    /**
     * Create fallback response when AI services fail
     */
    private Map<String, Object> createFallbackResponse() {
        Map<String, Object> response = new HashMap<>();
        response.put("title", "Daily Boost");
        response.put("verse", "Philippians 4:13");
        response.put("message", "I can do all things through Christ who strengthens me. Remember that you are capable of amazing things when you trust in God's plan for your life.");
        return response;
    }
} 