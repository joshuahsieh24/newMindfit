package com.mindfit.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mindfit.scripture.Scripture;
import com.mindfit.scripture.ScriptureRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class VerseFinderService {
    
    @Autowired
    private ScriptureRepository scriptureRepository;
    
    @Autowired
    private OpenAIService openAIService;
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    /**
     * Find the best verses for a given request
     */
    public List<Scripture> findBestVerses(String request, int k) {
        try {
            // Get embedding for the request
            List<Double> requestEmbedding = openAIService.getEmbedding(request);
            
            // Get all scriptures with embeddings
            List<Scripture> allScriptures = scriptureRepository.findAllWithEmbeddings();
            
            // Calculate similarities and sort
            List<ScriptureWithSimilarity> scripturesWithSimilarity = allScriptures.stream()
                .map(scripture -> {
                    double similarity = calculateCosineSimilarity(requestEmbedding, getEmbeddingFromScripture(scripture));
                    return new ScriptureWithSimilarity(scripture, similarity);
                })
                .sorted(Comparator.comparing(ScriptureWithSimilarity::getSimilarity).reversed())
                .limit(k)
                .collect(Collectors.toList());
            
            return scripturesWithSimilarity.stream()
                .map(ScriptureWithSimilarity::getScripture)
                .collect(Collectors.toList());
                
        } catch (Exception e) {
            // Fallback to random verses if embedding fails
            return scriptureRepository.findRandomScriptures(k);
        }
    }
    
    /**
     * Calculate cosine similarity between two vectors
     */
    private double calculateCosineSimilarity(List<Double> vector1, List<Double> vector2) {
        if (vector1.size() != vector2.size()) {
            return 0.0;
        }
        
        double dotProduct = 0.0;
        double norm1 = 0.0;
        double norm2 = 0.0;
        
        for (int i = 0; i < vector1.size(); i++) {
            double v1 = vector1.get(i);
            double v2 = vector2.get(i);
            dotProduct += v1 * v2;
            norm1 += v1 * v1;
            norm2 += v2 * v2;
        }
        
        if (norm1 == 0 || norm2 == 0) {
            return 0.0;
        }
        
        return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
    }
    
    /**
     * Parse embedding from scripture
     */
    private List<Double> getEmbeddingFromScripture(Scripture scripture) {
        try {
            String embeddingJson = scripture.getEmbedding();
            return objectMapper.readValue(embeddingJson, new TypeReference<List<Double>>() {});
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }
    
    /**
     * Helper class to hold scripture with similarity score
     */
    private static class ScriptureWithSimilarity {
        private final Scripture scripture;
        private final double similarity;
        
        public ScriptureWithSimilarity(Scripture scripture, double similarity) {
            this.scripture = scripture;
            this.similarity = similarity;
        }
        
        public Scripture getScripture() {
            return scripture;
        }
        
        public double getSimilarity() {
            return similarity;
        }
    }
} 