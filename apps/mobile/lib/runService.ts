import { GpsPoint } from './types';
import { config, getApiUrl } from './config';

// Haversine formula to calculate distance between two GPS points
export const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

// Calculate total distance from GPS points
export const calculateTotalDistance = (points: GpsPoint[]): number => {
  if (points.length < 2) return 0;
  
  let totalDistance = 0;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    totalDistance += calculateDistance(prev.lat, prev.lon, curr.lat, curr.lon);
  }
  
  return totalDistance;
};

// Calculate pace (minutes per kilometer)
export const calculatePace = (distanceMeters: number, durationSeconds: number): number => {
  if (distanceMeters <= 0 || durationSeconds <= 0) return 0;
  
  const distanceKm = distanceMeters / 1000;
  const durationMinutes = durationSeconds / 60;
  return durationMinutes / distanceKm;
};

// Format time as HH:MM:SS
export const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// Format distance in meters to readable format
export const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  } else {
    return `${(meters / 1000).toFixed(2)}km`;
  }
};

// Format pace (minutes per kilometer)
export const formatPace = (paceMinutesPerKm: number): string => {
  const minutes = Math.floor(paceMinutesPerKm);
  const seconds = Math.round((paceMinutesPerKm - minutes) * 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}/km`;
};

// API calls for run tracking
export const startRun = async (startedAt: string): Promise<string> => {
  try {
    const response = await fetch(getApiUrl('/api/v1/run/start'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ startedAt }),
    });

    if (!response.ok) {
      throw new Error('Failed to start run');
    }

    const data = await response.json();
    return data.runId;
  } catch (error) {
    console.error('Error starting run:', error);
    // Return a mock run ID for offline functionality
    return `mock-run-${Date.now()}`;
  }
};

export const saveRunPoints = async (runId: string, points: GpsPoint[]): Promise<void> => {
  try {
    const response = await fetch(getApiUrl('/api/v1/run/points'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ runId, points }),
    });

    if (!response.ok) {
      throw new Error('Failed to save run points');
    }
  } catch (error) {
    console.error('Error saving run points:', error);
    // Silently fail for offline functionality
  }
};

export const stopRun = async (runId: string, endedAt: string, distanceMeters: number, durationSeconds: number): Promise<void> => {
  try {
    const response = await fetch(getApiUrl('/api/v1/run/stop'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        runId, 
        endedAt, 
        distanceMeters, 
        durationSeconds 
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to stop run');
    }
  } catch (error) {
    console.error('Error stopping run:', error);
    // Silently fail for offline functionality
  }
}; 