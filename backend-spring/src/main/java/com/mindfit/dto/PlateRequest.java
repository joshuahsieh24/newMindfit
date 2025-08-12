package com.mindfit.dto;

public class PlateRequest {
    private Boolean protein;
    private Boolean vegetable;
    private Boolean grain;
    private Boolean hydrate;
    
    // Constructors
    public PlateRequest() {}
    
    public PlateRequest(Boolean protein, Boolean vegetable, Boolean grain, Boolean hydrate) {
        this.protein = protein;
        this.vegetable = vegetable;
        this.grain = grain;
        this.hydrate = hydrate;
    }
    
    // Getters and Setters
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
} 