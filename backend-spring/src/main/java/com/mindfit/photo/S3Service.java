package com.mindfit.photo;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class S3Service {
    
    @Value("${s3.bucket}")
    private String bucket;
    
    @Value("${s3.region}")
    private String region;
    
    @Value("${s3.accessKeyId}")
    private String accessKeyId;
    
    @Value("${s3.secretAccessKey}")
    private String secretAccessKey;
    
    private S3Presigner presigner;
    
    // Mock storage directory for development
    private static final String MOCK_STORAGE_DIR = "mock-photos";
    
    /**
     * Initialize the S3 presigner
     */
    private S3Presigner getPresigner() {
        if (presigner == null) {
            AwsBasicCredentials awsCredentials = AwsBasicCredentials.create(accessKeyId, secretAccessKey);
            StaticCredentialsProvider credentialsProvider = StaticCredentialsProvider.create(awsCredentials);
            
            presigner = S3Presigner.builder()
                .region(Region.of(region))
                .credentialsProvider(credentialsProvider)
                .build();
        }
        return presigner;
    }
    
    /**
     * Generate pre-signed URLs for photo upload
     */
    public Map<String, String> generateUrls(UUID userId, String mimeType) {
        try {
            // Check if AWS credentials are properly configured
            if ("placeholder-key".equals(accessKeyId) || "placeholder-secret".equals(secretAccessKey)) {
                // Return mock URLs for development/testing
                String key = generateS3Key(userId, mimeType);
                Map<String, String> result = new HashMap<>();
                result.put("key", key);
                result.put("putUrl", "http://192.168.68.89:8000/api/v1/photos/mock-upload");
                result.put("getUrl", "http://192.168.68.89:8000/api/v1/photos/mock-image/" + key);
                result.put("mock", "true");
                return result;
            }
            
            // Generate a unique S3 key
            String key = generateS3Key(userId, mimeType);
            
            // Create PUT request for upload (15 minutes)
            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(bucket)
                .key(key)
                .contentType(mimeType)
                .build();
            
            PutObjectPresignRequest putPresignRequest = PutObjectPresignRequest.builder()
                .signatureDuration(Duration.ofMinutes(15))
                .putObjectRequest(putObjectRequest)
                .build();
            
            String putUrl = getPresigner().presignPutObject(putPresignRequest).url().toString();
            
            // Create GET request for download (60 minutes)
            GetObjectRequest getObjectRequest = GetObjectRequest.builder()
                .bucket(bucket)
                .key(key)
                .build();
            
            GetObjectPresignRequest getPresignRequest = GetObjectPresignRequest.builder()
                .signatureDuration(Duration.ofMinutes(60))
                .getObjectRequest(getObjectRequest)
                .build();
            
            String getUrl = getPresigner().presignGetObject(getPresignRequest).url().toString();
            
            // Return the URLs
            Map<String, String> result = new HashMap<>();
            result.put("key", key);
            result.put("putUrl", putUrl);
            result.put("getUrl", getUrl);
            
            return result;
            
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate S3 URLs", e);
        }
    }
    
    /**
     * Store uploaded image data locally for mock mode
     */
    public void storeMockImage(String key, byte[] imageData) throws IOException {
        // Create mock storage directory if it doesn't exist
        Path storageDir = Paths.get(MOCK_STORAGE_DIR);
        if (!Files.exists(storageDir)) {
            Files.createDirectories(storageDir);
        }
        
        // Store the image file
        Path imagePath = storageDir.resolve(key.replace("/", "_"));
        Files.write(imagePath, imageData);
    }
    
    /**
     * Get mock image data
     */
    public byte[] getMockImage(String key) throws IOException {
        Path storageDir = Paths.get(MOCK_STORAGE_DIR);
        Path imagePath = storageDir.resolve(key.replace("/", "_"));
        
        if (Files.exists(imagePath)) {
            return Files.readAllBytes(imagePath);
        }
        
        // Return a placeholder image if file doesn't exist
        return generatePlaceholderImage();
    }
    
    /**
     * Generate a simple placeholder image
     */
    private byte[] generatePlaceholderImage() {
        // This is a minimal 1x1 pixel PNG image
        return new byte[] {
            (byte) 0x89, (byte) 0x50, (byte) 0x4E, (byte) 0x47, (byte) 0x0D, (byte) 0x0A, (byte) 0x1A, (byte) 0x0A,
            (byte) 0x00, (byte) 0x00, (byte) 0x00, (byte) 0x0D, (byte) 0x49, (byte) 0x48, (byte) 0x44, (byte) 0x52,
            (byte) 0x00, (byte) 0x00, (byte) 0x00, (byte) 0x01, (byte) 0x00, (byte) 0x00, (byte) 0x00, (byte) 0x01,
            (byte) 0x08, (byte) 0x02, (byte) 0x00, (byte) 0x00, (byte) 0x00, (byte) 0x90, (byte) 0x77, (byte) 0x53,
            (byte) 0xDE, (byte) 0x00, (byte) 0x00, (byte) 0x00, (byte) 0x0C, (byte) 0x49, (byte) 0x44, (byte) 0x41,
            (byte) 0x54, (byte) 0x08, (byte) 0x99, (byte) 0x01, (byte) 0x01, (byte) 0x00, (byte) 0x00, (byte) 0x00,
            (byte) 0xFF, (byte) 0xFF, (byte) 0x00, (byte) 0x00, (byte) 0x00, (byte) 0x02, (byte) 0x00, (byte) 0x01,
            (byte) 0xE2, (byte) 0x21, (byte) 0xBC, (byte) 0x33, (byte) 0x00, (byte) 0x00, (byte) 0x00, (byte) 0x00,
            (byte) 0x49, (byte) 0x45, (byte) 0x4E, (byte) 0x44, (byte) 0xAE, (byte) 0x42, (byte) 0x60, (byte) 0x82
        };
    }
    
    /**
     * Generate a unique S3 key for the photo
     */
    private String generateS3Key(UUID userId, String mimeType) {
        String extension = getFileExtension(mimeType);
        String timestamp = String.valueOf(System.currentTimeMillis());
        String randomId = UUID.randomUUID().toString().substring(0, 8);
        
        return String.format("users/%s/photos/%s_%s%s", 
            userId.toString(), 
            timestamp, 
            randomId, 
            extension);
    }
    
    /**
     * Get file extension from MIME type
     */
    private String getFileExtension(String mimeType) {
        switch (mimeType.toLowerCase()) {
            case "image/jpeg":
            case "image/jpg":
                return ".jpg";
            case "image/png":
                return ".png";
            case "image/gif":
                return ".gif";
            case "image/webp":
                return ".webp";
            default:
                return ".jpg"; // Default to jpg
        }
    }
} 