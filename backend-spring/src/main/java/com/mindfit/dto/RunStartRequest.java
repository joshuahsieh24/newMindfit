package com.mindfit.dto;

import java.time.LocalDateTime;

public class RunStartRequest {
    private LocalDateTime startedAt;
    
    // Constructors
    public RunStartRequest() {}
    
    public RunStartRequest(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }
    
    // Getters and Setters
    public LocalDateTime getStartedAt() {
        return startedAt;
    }
    
    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }
} 