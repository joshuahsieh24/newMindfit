package com.mindfit.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.UUID;

@Service
public class SupabaseService {
    
    @Value("${supabase.url}")
    private String supabaseUrl;
    
    @Value("${supabase.service-role-key}")
    private String serviceRoleKey;
    
    private SecretKey jwtSecretKey;
    
    /**
     * Initialize JWT secret key from service role key
     */
    private SecretKey getJwtSecretKey() {
        if (jwtSecretKey == null) {
            // Extract the secret from the service role key
            String secret = serviceRoleKey.split("\\.")[2];
            jwtSecretKey = Keys.hmacShaKeyFor(secret.getBytes());
        }
        return jwtSecretKey;
    }
    
    /**
     * Validate JWT token and extract user ID
     */
    public UUID validateTokenAndGetUserId(String token) {
        try {
            // Remove "Bearer " prefix if present
            if (token.startsWith("Bearer ")) {
                token = token.substring(7);
            }
            
            // Handle mock token for development
            if ("mock-token-for-testing".equals(token)) {
                // Return a consistent mock user ID for development
                return UUID.fromString("00000000-0000-0000-0000-000000000001");
            }
            
            Claims claims = Jwts.parser()
                .verifyWith(getJwtSecretKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
            
            // Extract user ID from claims
            String userId = claims.getSubject();
            if (userId == null) {
                throw new RuntimeException("No user ID in token");
            }
            
            return UUID.fromString(userId);
            
        } catch (Exception e) {
            throw new RuntimeException("Invalid token: " + e.getMessage());
        }
    }
    
    /**
     * Get Supabase URL
     */
    public String getSupabaseUrl() {
        return supabaseUrl;
    }
    
    /**
     * Get service role key
     */
    public String getServiceRoleKey() {
        return serviceRoleKey;
    }
} 