package com.mindfit.photo;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "progress_photos")
public class ProgressPhoto {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(name = "user_id", nullable = false)
    private UUID userId;
    
    @Column(name = "s3_key", nullable = false)
    private String s3Key;
    
    @Column(name = "taken_at")
    private LocalDateTime takenAt;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    // Transient field for the get URL (not stored in database)
    @Transient
    private String getUrl;
    
    // Constructors
    public ProgressPhoto() {}
    
    public ProgressPhoto(UUID userId, String s3Key, LocalDateTime takenAt) {
        this.userId = userId;
        this.s3Key = s3Key;
        this.takenAt = takenAt;
        this.createdAt = LocalDateTime.now();
        // Generate the get URL for mock mode
        this.getUrl = "http://192.168.68.89:8000/api/v1/photos/mock-image/" + s3Key;
    }
    
    // Getters and Setters
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public UUID getUserId() {
        return userId;
    }
    
    public void setUserId(UUID userId) {
        this.userId = userId;
    }
    
    public String getS3Key() {
        return s3Key;
    }
    
    public void setS3Key(String s3Key) {
        this.s3Key = s3Key;
    }
    
    public LocalDateTime getTakenAt() {
        return takenAt;
    }
    
    public void setTakenAt(LocalDateTime takenAt) {
        this.takenAt = takenAt;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public String getGetUrl() {
        if (getUrl == null) {
            // Generate the get URL if not set
            getUrl = "http://192.168.68.89:8000/api/v1/photos/mock-image/" + s3Key;
        }
        return getUrl;
    }
    
    public void setGetUrl(String getUrl) {
        this.getUrl = getUrl;
    }
} 