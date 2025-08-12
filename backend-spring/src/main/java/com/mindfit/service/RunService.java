package com.mindfit.service;

import com.mindfit.dto.RunPointsRequest;
import com.mindfit.dto.RunStartRequest;
import com.mindfit.dto.RunStopRequest;
import com.mindfit.model.Run;
import com.mindfit.model.RunPoint;
import com.mindfit.repository.RunPointRepository;
import com.mindfit.repository.RunRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class RunService {
    
    @Autowired
    private RunRepository runRepository;
    
    @Autowired
    private RunPointRepository runPointRepository;
    
    /**
     * Start a new run
     */
    public UUID startRun(RunStartRequest request) {
        Run run = new Run();
        run.setStartedAt(request.getStartedAt());
        // TODO: Get actual user ID from authentication
        run.setUserId(UUID.randomUUID()); // Placeholder
        
        Run savedRun = runRepository.save(run);
        return savedRun.getId();
    }
    
    /**
     * Save GPS points for a run
     */
    public void saveRunPoints(RunPointsRequest request) {
        List<RunPoint> points = request.getPoints().stream()
            .map(point -> new RunPoint(
                request.getRunId(),
                point.getLat(),
                point.getLon(),
                point.getRecordedAt()
            ))
            .collect(Collectors.toList());
        
        runPointRepository.saveAll(points);
    }
    
    /**
     * Stop a run and save summary
     */
    public void stopRun(RunStopRequest request) {
        UUID runId = UUID.fromString(request.getRunId());
        Run run = runRepository.findById(runId)
            .orElseThrow(() -> new RuntimeException("Run not found"));
        
        run.setEndedAt(request.getEndedAt());
        run.setDistanceMeters(request.getDistanceMeters());
        run.setDurationSeconds(request.getDurationSeconds());
        
        // Calculate average pace (minutes per kilometer)
        if (request.getDistanceMeters() > 0 && request.getDurationSeconds() > 0) {
            double distanceKm = request.getDistanceMeters() / 1000.0;
            double durationMinutes = request.getDurationSeconds() / 60.0;
            double paceMinutesPerKm = durationMinutes / distanceKm;
            run.setAvgPace(paceMinutesPerKm);
        }
        
        runRepository.save(run);
    }
} 