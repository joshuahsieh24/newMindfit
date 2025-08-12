package com.mindfit.controller;

import com.mindfit.dto.WeightRequest;
import com.mindfit.model.Weight;
import com.mindfit.service.WeightService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/weight")
@CrossOrigin(origins = "*")
public class WeightController {
    
    @Autowired
    private WeightService weightService;
    
    @PostMapping
    public ResponseEntity<Weight> saveWeight(@RequestBody WeightRequest request) {
        // For now, using a default userId. In production, this would come from authentication
        String userId = "default-user";
        Weight weight = weightService.saveWeight(userId, request);
        return ResponseEntity.ok(weight);
    }
    
    @GetMapping("/latest")
    public ResponseEntity<Weight> getLatestWeight() {
        String userId = "default-user";
        Optional<Weight> weight = weightService.getLatestWeight(userId);
        return weight.map(ResponseEntity::ok)
                   .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/history")
    public ResponseEntity<List<Weight>> getWeightHistory() {
        String userId = "default-user";
        List<Weight> weights = weightService.getUserWeights(userId);
        return ResponseEntity.ok(weights);
    }
    
    @GetMapping("/change")
    public ResponseEntity<Double> getWeightChange() {
        String userId = "default-user";
        Double change = weightService.getWeightChange(userId);
        return ResponseEntity.ok(change);
    }
} 