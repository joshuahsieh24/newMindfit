package com.mindfit.controller;

import com.mindfit.dto.RunPointsRequest;
import com.mindfit.dto.RunStartRequest;
import com.mindfit.dto.RunStopRequest;
import com.mindfit.service.RunService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/run")
@CrossOrigin(origins = "*")
public class RunController {
    
    @Autowired
    private RunService runService;
    
    /**
     * Start a new run
     * POST /api/v1/run/start
     */
    @PostMapping("/start")
    public ResponseEntity<Map<String, String>> startRun(@RequestBody RunStartRequest request) {
        try {
            UUID runId = runService.startRun(request);
            
            Map<String, String> response = new HashMap<>();
            response.put("runId", runId.toString());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Save GPS points for a run
     * POST /api/v1/run/points
     */
    @PostMapping("/points")
    public ResponseEntity<Void> saveRunPoints(@RequestBody RunPointsRequest request) {
        try {
            runService.saveRunPoints(request);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Stop a run and save summary
     * POST /api/v1/run/stop
     */
    @PostMapping("/stop")
    public ResponseEntity<Void> stopRun(@RequestBody RunStopRequest request) {
        try {
            runService.stopRun(request);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
} 