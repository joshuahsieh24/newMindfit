package com.mindfit.service;

import com.mindfit.dto.PlateRequest;
import com.mindfit.model.Plate;
import com.mindfit.repository.PlateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class PlateService {
    
    @Autowired
    private PlateRepository plateRepository;
    
    @Autowired
    private OpenAIService openAIService;
    
    public Plate getTodayPlate() {
        LocalDate today = LocalDate.now();
        Optional<Plate> existingPlate = plateRepository.findByDate(today);
        
        if (existingPlate.isPresent()) {
            return existingPlate.get();
        } else {
            // Create a new plate for today
            Plate newPlate = new Plate(today);
            return plateRepository.save(newPlate);
        }
    }
    
    public Plate savePlate(PlateRequest request) {
        LocalDate today = LocalDate.now();
        Optional<Plate> existingPlate = plateRepository.findByDate(today);
        
        Plate plate;
        if (existingPlate.isPresent()) {
            plate = existingPlate.get();
        } else {
            plate = new Plate(today);
        }
        
        // Update the plate with the request data
        if (request.getProtein() != null) {
            plate.setProtein(request.getProtein());
        }
        if (request.getVegetable() != null) {
            plate.setVegetable(request.getVegetable());
        }
        if (request.getGrain() != null) {
            plate.setGrain(request.getGrain());
        }
        if (request.getHydrate() != null) {
            plate.setHydrate(request.getHydrate());
        }
        
        return plateRepository.save(plate);
    }
    
    public String getRecipeIdea(String missing) {
        try {
            String prompt = String.format(
                "Give me a quick 15-minute recipe idea for %s. " +
                "Keep it simple, no calorie counting, just a healthy suggestion. " +
                "Make it 1-2 sentences max.",
                missing
            );
            
            return openAIService.generateCompletion(prompt);
        } catch (Exception e) {
            return "Try adding some " + missing + " to your meal. Keep it simple and healthy!";
        }
    }
} 