package com.mindfit.controller;

import com.mindfit.push.PushNotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = "*")
public class PushTokenController {
    
    @Autowired
    private PushNotificationService pushNotificationService;
    
    /**
     * Save push token for a user
     * POST /api/v1/push-token
     */
    @PostMapping("/push-token")
    public ResponseEntity<Map<String, Object>> savePushToken(@RequestBody Map<String, String> request) {
        try {
            String userId = request.get("userId");
            String token = request.get("token");
            
            if (userId == null || token == null) {
                Map<String, Object> error = new HashMap<>();
                error.put("error", "userId and token are required");
                return ResponseEntity.badRequest().body(error);
            }
            
            pushNotificationService.savePushToken(userId, token);
            
            Map<String, Object> response = new HashMap<>();
            response.put("ok", true);
            response.put("message", "Push token saved successfully");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
} 