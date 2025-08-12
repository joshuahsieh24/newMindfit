package com.mindfit.service;

import com.mindfit.dto.WeightRequest;
import com.mindfit.model.Weight;
import com.mindfit.repository.WeightRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class WeightService {
    
    @Autowired
    private WeightRepository weightRepository;
    
    public Weight saveWeight(String userId, WeightRequest request) {
        Weight weight = new Weight(userId, request.getWeight(), request.getTakenAt());
        return weightRepository.save(weight);
    }
    
    public List<Weight> getUserWeights(String userId) {
        return weightRepository.findByUserIdOrderByTakenAtDesc(userId);
    }
    
    public Optional<Weight> getLatestWeight(String userId) {
        return weightRepository.findFirstByUserIdOrderByTakenAtDesc(userId);
    }
    
    public Double getWeightChange(String userId) {
        List<Weight> weights = getUserWeights(userId);
        if (weights.size() < 2) {
            return 0.0;
        }
        
        Weight latest = weights.get(0);
        Weight oldest = weights.get(weights.size() - 1);
        
        return latest.getWeight() - oldest.getWeight();
    }
} 