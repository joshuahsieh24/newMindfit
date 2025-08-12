package com.mindfit.scripture;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "scriptures")
public class Scripture {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "reference", nullable = false)
    private String reference;
    
    @Column(name = "text", columnDefinition = "TEXT", nullable = false)
    private String text;
    
    @Column(name = "embedding", columnDefinition = "TEXT")
    private String embedding; // JSON array of floats
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    // Constructors
    public Scripture() {}
    
    public Scripture(String reference, String text) {
        this.reference = reference;
        this.text = text;
        this.createdAt = LocalDateTime.now();
    }
    
    public Scripture(String reference, String text, String embedding) {
        this.reference = reference;
        this.text = text;
        this.embedding = embedding;
        this.createdAt = LocalDateTime.now();
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getReference() {
        return reference;
    }
    
    public void setReference(String reference) {
        this.reference = reference;
    }
    
    public String getText() {
        return text;
    }
    
    public void setText(String text) {
        this.text = text;
    }
    
    public String getEmbedding() {
        return embedding;
    }
    
    public void setEmbedding(String embedding) {
        this.embedding = embedding;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
} 