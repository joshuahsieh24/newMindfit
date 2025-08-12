package com.mindfit.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class MainController {
    
    /**
     * Root endpoint
     * GET /
     */
    @GetMapping("/")
    public ResponseEntity<Map<String, Object>> root() {
        Map<String, Object> response = new HashMap<>();
        response.put("message", "MindFit Backend API");
        response.put("version", "1.0.0");
        response.put("timestamp", LocalDateTime.now());
        return ResponseEntity.ok(response);
    }
    
    /**
     * Health check endpoint
     * GET /health
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "healthy");
        response.put("timestamp", LocalDateTime.now());
        response.put("service", "MindFit Backend");
        response.put("version", "1.0.0");
        return ResponseEntity.ok(response);
    }
    
    /**
     * API info endpoint
     * GET /api/info
     */
    @GetMapping("/api/info")
    public ResponseEntity<Map<String, Object>> apiInfo() {
        Map<String, Object> response = new HashMap<>();
        response.put("name", "MindFit Backend API");
        response.put("version", "1.0.0");
        response.put("description", "Spring Boot backend for MindFit fitness and faith app");
        response.put("endpoints", Map.of(
            "health", "GET /health",
            "workout_log", "POST /api/v1/log",
            "mood_log", "POST /api/v1/mood",
            "workout_today", "GET /api/v1/workout/today",
            "mood_recent", "GET /api/v1/mood/recent"
        ));
        return ResponseEntity.ok(response);
    }
} 