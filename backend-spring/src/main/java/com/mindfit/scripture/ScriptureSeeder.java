package com.mindfit.scripture;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mindfit.service.OpenAIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ScriptureSeeder implements CommandLineRunner {
    
    @Autowired
    private ScriptureRepository scriptureRepository;
    
    @Autowired
    private OpenAIService openAIService;
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    // Sample verses for seeding
    private static final List<ScriptureData> SAMPLE_VERSES = List.of(
        new ScriptureData("Philippians 4:13", "I can do all things through Christ who strengthens me."),
        new ScriptureData("Isaiah 40:31", "But those who hope in the Lord will renew their strength. They will soar on wings like eagles; they will run and not grow weary, they will walk and not be faint."),
        new ScriptureData("Jeremiah 29:11", "For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future."),
        new ScriptureData("Psalm 23:1-3", "The Lord is my shepherd, I lack nothing. He makes me lie down in green pastures, he leads me beside quiet waters, he refreshes my soul."),
        new ScriptureData("Romans 8:28", "And we know that in all things God works for the good of those who love him, who have been called according to his purpose."),
        new ScriptureData("Joshua 1:9", "Have I not commanded you? Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go."),
        new ScriptureData("Matthew 11:28", "Come to me, all you who are weary and burdened, and I will give you rest."),
        new ScriptureData("2 Timothy 1:7", "For God has not given us a spirit of fear, but of power and of love and of a sound mind."),
        new ScriptureData("Proverbs 3:5-6", "Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight."),
        new ScriptureData("1 Corinthians 16:14", "Do everything in love.")
    );
    
    @Override
    public void run(String... args) throws Exception {
        // Only seed if no scriptures exist
        if (scriptureRepository.count() == 0) {
            seedScriptures();
        }
    }
    
    private void seedScriptures() {
        System.out.println("Seeding scriptures...");
        
        for (ScriptureData verseData : SAMPLE_VERSES) {
            try {
                String embeddingJson = "[]"; // Default empty embedding
                
                // Only try to generate embedding if OpenAI is configured
                if (openAIService.isConfigured()) {
                    try {
                        // Generate embedding for the verse text
                        List<Double> embedding = openAIService.getEmbedding(verseData.text);
                        embeddingJson = objectMapper.writeValueAsString(embedding);
                        System.out.println("Generated embedding for: " + verseData.reference);
                    } catch (Exception e) {
                        System.err.println("Failed to generate embedding for " + verseData.reference + ": " + e.getMessage());
                        // Continue with empty embedding
                    }
                } else {
                    System.out.println("OpenAI not configured, skipping embeddings");
                }
                
                // Create and save scripture
                Scripture scripture = new Scripture(verseData.reference, verseData.text, embeddingJson);
                scriptureRepository.save(scripture);
                
                System.out.println("Seeded: " + verseData.reference);
                
                // Small delay to avoid rate limiting
                Thread.sleep(100);
                
            } catch (Exception e) {
                System.err.println("Failed to seed verse " + verseData.reference + ": " + e.getMessage());
            }
        }
        
        System.out.println("Scripture seeding completed!");
    }
    
    private static class ScriptureData {
        final String reference;
        final String text;
        
        ScriptureData(String reference, String text) {
            this.reference = reference;
            this.text = text;
        }
    }
} 