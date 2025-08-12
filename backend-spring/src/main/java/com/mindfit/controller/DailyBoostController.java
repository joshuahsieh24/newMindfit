package com.mindfit.controller;

import com.mindfit.service.DailyBoostService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = "*")
public class DailyBoostController {
    
    @Autowired
    private DailyBoostService dailyBoostService;
    
    /**
     * Get daily boost message
     * GET /api/v1/daily-boost?topic=confidence
     */
    @GetMapping("/daily-boost")
    public ResponseEntity<Map<String, Object>> getDailyBoost(
            @RequestParam(value = "topic", defaultValue = "encouragement") String topic) {
        
        Map<String, Object> response = dailyBoostService.generateDailyBoost(topic);
        return ResponseEntity.ok(response);
    }
} 