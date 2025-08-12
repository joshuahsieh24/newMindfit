package com.mindfit.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "plate")
public class Plate {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "date", nullable = false)
    private LocalDate date;
    
    @Column(name = "protein")
    private Boolean protein = false;
    
    @Column(name = "vegetable")
    private Boolean vegetable = false;
    
    @Column(name = "grain")
    private Boolean grain = false;
    
    @Column(name = "hydrate")
    private Boolean hydrate = false;
    
    // Constructors
    public Plate() {}
    
    public Plate(LocalDate date) {
        this.date = date;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public LocalDate getDate() {
        return date;
    }
    
    public void setDate(LocalDate date) {
        this.date = date;
    }
    
    public Boolean getProtein() {
        return protein;
    }
    
    public void setProtein(Boolean protein) {
        this.protein = protein;
    }
    
    public Boolean getVegetable() {
        return vegetable;
    }
    
    public void setVegetable(Boolean vegetable) {
        this.vegetable = vegetable;
    }
    
    public Boolean getGrain() {
        return grain;
    }
    
    public void setGrain(Boolean grain) {
        this.grain = grain;
    }
    
    public Boolean getHydrate() {
        return hydrate;
    }
    
    public void setHydrate(Boolean hydrate) {
        this.hydrate = hydrate;
    }
    
    // Helper method to check if all habits are completed
    public boolean isAllCompleted() {
        return protein && vegetable && grain && hydrate;
    }
} 