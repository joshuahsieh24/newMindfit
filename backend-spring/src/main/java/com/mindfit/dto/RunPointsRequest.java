package com.mindfit.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public class RunPointsRequest {
    private UUID runId;
    private List<GpsPoint> points;
    
    public static class GpsPoint {
        private Double lat;
        private Double lon;
        private LocalDateTime recordedAt;
        
        // Constructors
        public GpsPoint() {}
        
        public GpsPoint(Double lat, Double lon, LocalDateTime recordedAt) {
            this.lat = lat;
            this.lon = lon;
            this.recordedAt = recordedAt;
        }
        
        // Getters and Setters
        public Double getLat() {
            return lat;
        }
        
        public void setLat(Double lat) {
            this.lat = lat;
        }
        
        public Double getLon() {
            return lon;
        }
        
        public void setLon(Double lon) {
            this.lon = lon;
        }
        
        public LocalDateTime getRecordedAt() {
            return recordedAt;
        }
        
        public void setRecordedAt(LocalDateTime recordedAt) {
            this.recordedAt = recordedAt;
        }
    }
    
    // Constructors
    public RunPointsRequest() {}
    
    public RunPointsRequest(UUID runId, List<GpsPoint> points) {
        this.runId = runId;
        this.points = points;
    }
    
    // Getters and Setters
    public UUID getRunId() {
        return runId;
    }
    
    public void setRunId(UUID runId) {
        this.runId = runId;
    }
    
    public List<GpsPoint> getPoints() {
        return points;
    }
    
    public void setPoints(List<GpsPoint> points) {
        this.points = points;
    }
} 