package com.mindfit.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "run_points")
public class RunPoint {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(name = "run_id", nullable = false)
    private UUID runId;
    
    @Column(nullable = false)
    private Double lat;
    
    @Column(nullable = false)
    private Double lon;
    
    @Column(name = "recorded_at", nullable = false)
    private LocalDateTime recordedAt;
    
    // Constructors
    public RunPoint() {}
    
    public RunPoint(UUID runId, Double lat, Double lon, LocalDateTime recordedAt) {
        this.runId = runId;
        this.lat = lat;
        this.lon = lon;
        this.recordedAt = recordedAt;
    }
    
    // Getters and Setters
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public UUID getRunId() {
        return runId;
    }
    
    public void setRunId(UUID runId) {
        this.runId = runId;
    }
    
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