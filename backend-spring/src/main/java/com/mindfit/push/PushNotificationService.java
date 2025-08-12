package com.mindfit.push;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mindfit.service.DailyBoostService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class PushNotificationService {
    
    @Autowired
    private PushTokenRepository pushTokenRepository;
    
    @Autowired
    private DailyBoostService dailyBoostService;
    
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    private static final String EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";
    
    /**
     * Save push token for a user
     */
    public void savePushToken(String userId, String token) {
        // Check if token already exists
        PushToken existingToken = pushTokenRepository.findByToken(token);
        if (existingToken != null) {
            existingToken.setUserId(userId);
            pushTokenRepository.save(existingToken);
        } else {
            PushToken newToken = new PushToken(userId, token);
            pushTokenRepository.save(newToken);
        }
    }
    
    /**
     * Send push notification to a specific token
     */
    public void sendPushNotification(String token, String title, String body) {
        try {
            Map<String, Object> notification = new HashMap<>();
            notification.put("to", token);
            notification.put("title", title);
            notification.put("body", body);
            notification.put("sound", "default");
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(notification, headers);
            ResponseEntity<String> response = restTemplate.exchange(EXPO_PUSH_URL, HttpMethod.POST, request, String.class);
            
            if (response.getStatusCode() != HttpStatus.OK) {
                System.err.println("Failed to send push notification: " + response.getStatusCode());
            }
            
        } catch (Exception e) {
            System.err.println("Error sending push notification: " + e.getMessage());
        }
    }
    
    /**
     * Send daily boost to all users (scheduled at 6 AM PST)
     */
    @Scheduled(cron = "0 0 6 * * ?", zone = "America/Los_Angeles")
    public void sendDailyBoostToAllUsers() {
        try {
            // Get daily boost message
            Map<String, Object> dailyBoost = dailyBoostService.generateDailyBoost("encouragement");
            String title = (String) dailyBoost.get("title");
            String message = (String) dailyBoost.get("message");
            
            // Get all push tokens
            List<PushToken> allTokens = pushTokenRepository.findAll();
            
            System.out.println("Sending daily boost to " + allTokens.size() + " users");
            
            // Send to each user
            for (PushToken token : allTokens) {
                sendPushNotification(token.getToken(), title, message);
                
                // Small delay to avoid rate limiting
                Thread.sleep(100);
            }
            
            System.out.println("Daily boost notifications sent successfully!");
            
        } catch (Exception e) {
            System.err.println("Error sending daily boost notifications: " + e.getMessage());
        }
    }
} 