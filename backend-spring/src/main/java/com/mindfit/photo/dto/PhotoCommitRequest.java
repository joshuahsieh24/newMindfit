package com.mindfit.photo.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public class PhotoCommitRequest {
    
    @NotNull(message = "S3 key is required")
    private String key;
    
    private LocalDateTime takenAt;
    
    // Constructors
    public PhotoCommitRequest() {}
    
    public PhotoCommitRequest(String key) {
        this.key = key;
    }
    
    public PhotoCommitRequest(String key, LocalDateTime takenAt) {
        this.key = key;
        this.takenAt = takenAt;
    }
    
    // Getters and Setters
    public String getKey() {
        return key;
    }
    
    public void setKey(String key) {
        this.key = key;
    }
    
    public LocalDateTime getTakenAt() {
        return takenAt;
    }
    
    public void setTakenAt(LocalDateTime takenAt) {
        this.takenAt = takenAt;
    }
} 