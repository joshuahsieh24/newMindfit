package com.mindfit.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;

public class MoodRequest {
    
    @NotNull(message = "Mood is required")
    @Min(value = 1, message = "Mood must be between 1 and 5")
    @Max(value = 5, message = "Mood must be between 1 and 5")
    private Integer mood;
    
    private String note; // Optional
    
    // Constructors
    public MoodRequest() {}
    
    public MoodRequest(Integer mood) {
        this.mood = mood;
    }
    
    public MoodRequest(Integer mood, String note) {
        this.mood = mood;
        this.note = note;
    }
    
    // Getters and Setters
    public Integer getMood() {
        return mood;
    }
    
    public void setMood(Integer mood) {
        this.mood = mood;
    }
    
    public String getNote() {
        return note;
    }
    
    public void setNote(String note) {
        this.note = note;
    }
} 