package com.mindfit.photo;

import com.mindfit.photo.dto.PhotoCommitRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/photos")
@CrossOrigin(origins = "*")
public class PhotoController {
    
    @Autowired
    private S3Service s3Service;
    
    @Autowired
    private ProgressPhotoRepository photoRepository;
    
    /**
     * Generate pre-signed URLs for photo upload
     * GET /api/v1/photos/presign?mime=image/jpeg
     */
    @GetMapping("/presign")
    public ResponseEntity<Map<String, String>> generatePresignUrl(
            @RequestParam String mime,
            HttpServletRequest request) {
        try {
            // Get user ID from authenticated request
            UUID userId = (UUID) request.getAttribute("userId");
            
            Map<String, String> urls = s3Service.generateUrls(userId, mime);
            
            return ResponseEntity.ok(urls);
            
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    /**
     * Mock upload endpoint for development
     * PUT /api/v1/photos/mock-upload
     */
    @PutMapping("/mock-upload")
    public ResponseEntity<Map<String, Object>> mockUpload(@RequestBody byte[] imageData) {
        try {
            // Store the image data locally
            String key = "mock-upload-" + System.currentTimeMillis() + ".jpg";
            s3Service.storeMockImage(key, imageData);
            
            Map<String, Object> response = new HashMap<>();
            response.put("ok", true);
            response.put("message", "Mock upload successful");
            response.put("key", key);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    /**
     * Serve mock images
     * GET /api/v1/photos/mock-image/{key}
     */
    @GetMapping("/mock-image/{key}")
    public ResponseEntity<byte[]> getMockImage(@PathVariable String key) {
        try {
            byte[] imageData = s3Service.getMockImage(key);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.IMAGE_JPEG);
            headers.setContentLength(imageData.length);
            
            return ResponseEntity.ok()
                .headers(headers)
                .body(imageData);
                
        } catch (IOException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    /**
     * Commit a photo upload to the database
     * POST /api/v1/photos/commit
     */
    @PostMapping("/commit")
    public ResponseEntity<Map<String, Object>> commitPhoto(
            @Valid @RequestBody PhotoCommitRequest request,
            HttpServletRequest httpRequest) {
        try {
            // Get user ID from authenticated request
            UUID userId = (UUID) httpRequest.getAttribute("userId");
            
            // Create the progress photo record
            LocalDateTime takenAt = request.getTakenAt() != null ? 
                request.getTakenAt() : LocalDateTime.now();
            
            ProgressPhoto photo = new ProgressPhoto(userId, request.getKey(), takenAt);
            ProgressPhoto savedPhoto = photoRepository.save(photo);
            
            Map<String, Object> response = new HashMap<>();
            response.put("ok", true);
            response.put("photoId", savedPhoto.getId());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    /**
     * Get all photos for the current user
     * GET /api/v1/photos
     */
    @GetMapping
    public ResponseEntity<?> getUserPhotos(HttpServletRequest request) {
        try {
            // Get user ID from authenticated request
            UUID userId = (UUID) request.getAttribute("userId");
            
            var photos = photoRepository.findByUserIdOrderByTakenAtDesc(userId);
            
            return ResponseEntity.ok(photos);
            
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    /**
     * Get a specific photo by ID
     * GET /api/v1/photos/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getPhoto(@PathVariable UUID id) {
        try {
            var photo = photoRepository.findById(id);
            
            if (photo.isPresent()) {
                return ResponseEntity.ok(photo.get());
            } else {
                return ResponseEntity.notFound().build();
            }
            
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
} 