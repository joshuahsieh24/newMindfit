package com.mindfit.dto;

import java.time.LocalDateTime;

public class RunStopRequest {
    private String runId;
    private LocalDateTime endedAt;
    private Double distanceMeters;
    private Integer durationSeconds;
    
    // Constructors
    public RunStopRequest() {}
    
    public RunStopRequest(String runId, LocalDateTime endedAt, Double distanceMeters, Integer durationSeconds) {
        this.runId = runId;
        this.endedAt = endedAt;
        this.distanceMeters = distanceMeters;
        this.durationSeconds = durationSeconds;
    }
    
    // Getters and Setters
    public String getRunId() {
        return runId;
    }
    
    public void setRunId(String runId) {
        this.runId = runId;
    }
    
    public LocalDateTime getEndedAt() {
        return endedAt;
    }
    
    public void setEndedAt(LocalDateTime endedAt) {
        this.endedAt = endedAt;
    }
    
    public Double getDistanceMeters() {
        return distanceMeters;
    }
    
    public void setDistanceMeters(Double distanceMeters) {
        this.distanceMeters = distanceMeters;
    }
    
    public Integer getDurationSeconds() {
        return durationSeconds;
    }
    
    public void setDurationSeconds(Integer durationSeconds) {
        this.durationSeconds = durationSeconds;
    }
} 