package com.mindfit.config;

import com.mindfit.service.SupabaseService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.UUID;

@Component
public class AuthInterceptor implements HandlerInterceptor {
    
    @Autowired
    private SupabaseService supabaseService;
    
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // Skip authentication for certain endpoints
        String path = request.getRequestURI();
        if (path.equals("/health") || path.equals("/") || path.equals("/api/info")) {
            return true;
        }
        
        // Get Authorization header
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("{\"error\": \"Missing or invalid Authorization header\"}");
            return false;
        }
        
        try {
            // Validate token and get user ID
            UUID userId = supabaseService.validateTokenAndGetUserId(authHeader);
            
            // Store user ID in request attributes for controllers to access
            request.setAttribute("userId", userId);
            
            return true;
            
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("{\"error\": \"Invalid token: " + e.getMessage() + "\"}");
            return false;
        }
    }
} 