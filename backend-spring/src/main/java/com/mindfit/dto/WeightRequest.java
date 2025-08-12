package com.mindfit.dto;

import java.time.LocalDateTime;

public class WeightRequest {
    private Double weight;
    private LocalDateTime takenAt;
    
    // Constructors
    public WeightRequest() {}
    
    public WeightRequest(Double weight, LocalDateTime takenAt) {
        this.weight = weight;
        this.takenAt = takenAt;
    }
    
    // Getters and Setters
    public Double getWeight() {
        return weight;
    }
    
    public void setWeight(Double weight) {
        this.weight = weight;
    }
    
    public LocalDateTime getTakenAt() {
        return takenAt;
    }
    
    public void setTakenAt(LocalDateTime takenAt) {
        this.takenAt = takenAt;
    }
} 