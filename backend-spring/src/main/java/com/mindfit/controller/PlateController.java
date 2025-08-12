package com.mindfit.controller;

import com.mindfit.dto.PlateRequest;
import com.mindfit.model.Plate;
import com.mindfit.service.PlateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/plate")
@CrossOrigin(origins = "*")
public class PlateController {
    
    @Autowired
    private PlateService plateService;
    
    @GetMapping("/today")
    public ResponseEntity<Plate> getTodayPlate() {
        Plate plate = plateService.getTodayPlate();
        return ResponseEntity.ok(plate);
    }
    
    @PostMapping
    public ResponseEntity<Plate> savePlate(@RequestBody PlateRequest request) {
        Plate plate = plateService.savePlate(request);
        return ResponseEntity.ok(plate);
    }
    
    @GetMapping("/idea")
    public ResponseEntity<Map<String, String>> getRecipeIdea(@RequestParam String missing) {
        String idea = plateService.getRecipeIdea(missing);
        Map<String, String> response = new HashMap<>();
        response.put("idea", idea);
        return ResponseEntity.ok(response);
    }
} 