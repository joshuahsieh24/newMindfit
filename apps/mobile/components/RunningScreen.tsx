import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Dimensions } from 'react-native';
import MapView, { Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { RunData, GpsPoint } from '../lib/types';
import { calculateTotalDistance, startRun, saveRunPoints, stopRun } from '../lib/runService';

interface RunningScreenProps {
  onStopRun: (runData: RunData) => void;
}

// Utility functions for formatting
const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(2)}km`;
};

const formatPace = (pace: number): string => {
  if (pace === 0) return '--:--';
  const minutes = Math.floor(pace);
  const seconds = Math.round((pace - minutes) * 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}/km`;
};

const RunningScreen: React.FC<RunningScreenProps> = ({ onStopRun }) => {
  const [_isRunning, setIsRunning] = useState(false);
  const [runData, setRunData] = useState<RunData>({
    startedAt: new Date().toISOString(),
    points: [],
  });
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [distanceMeters, setDistanceMeters] = useState(0);
  const [currentPace, setCurrentPace] = useState(0);
  
  const locationSubscription = useRef<Location.LocationSubscription | null>(null);
  const timerInterval = useRef<NodeJS.Timeout | null>(null);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    startTracking();
    return () => {
      stopTracking();
    };
  }, []);

  const startTracking = async () => {
    try {
      setIsRunning(true);
      
      // Start the run on the backend
      const runId = await startRun(runData.startedAt);
      setRunData(prev => ({ ...prev, runId }));

      // Start timer
      timerInterval.current = setInterval(() => {
        setElapsedSeconds(prev => {
          const newSeconds = prev + 1;
          // Update pace every 10 seconds
          if (newSeconds % 10 === 0 && distanceMeters > 0) {
            const pace = (newSeconds / 60) / (distanceMeters / 1000);
            setCurrentPace(pace);
          }
          return newSeconds;
        });
      }, 1000);

      // Start location tracking
      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 5000, // 5 seconds
          distanceInterval: 10, // 10 meters
        },
        (location) => {
          const newPoint: GpsPoint = {
            lat: location.coords.latitude,
            lon: location.coords.longitude,
            recordedAt: new Date().toISOString(),
          };

          setRunData(prev => {
            const newPoints = [...prev.points, newPoint];
            const newDistance = calculateTotalDistance(newPoints);
            setDistanceMeters(newDistance);
            return { ...prev, points: newPoints };
          });
        }
      );

    } catch (error) {
      console.error('Error starting tracking:', error);
      Alert.alert('Error', 'Failed to start run tracking. Please try again.');
    }
  };

  const stopTracking = () => {
    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
    }
    
    if (timerInterval.current) {
      clearInterval(timerInterval.current);
      timerInterval.current = null;
    }
  };

  const handleStopRun = async () => {
    try {
      setIsRunning(false);
      stopTracking();

      const endedAt = new Date().toISOString();
      const finalRunData = {
        ...runData,
        endedAt,
        summary: {
          distanceMeters,
          durationSeconds: elapsedSeconds,
          avgPace: currentPace,
        },
      };

      // Save points to backend
      if (runData.runId && runData.points.length > 0) {
        await saveRunPoints(runData.runId, runData.points);
      }

      // Stop run on backend
      if (runData.runId) {
        await stopRun(runData.runId, endedAt, distanceMeters, elapsedSeconds);
      }

      // Navigate to summary screen
      onStopRun(finalRunData);

    } catch (error) {
      console.error('Error stopping run:', error);
      Alert.alert('Error', 'Failed to save run. Please try again.');
    }
  };

  const getMapCoordinates = () => {
    if (runData.points.length === 0) {
      return {
        latitude: 37.7749, // Default to San Francisco
        longitude: -122.4194,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
    }

    const lats = runData.points.map(p => p.lat);
    const lons = runData.points.map(p => p.lon);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);

    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLon + maxLon) / 2,
      latitudeDelta: (maxLat - minLat) * 1.5 || 0.01,
      longitudeDelta: (maxLon - minLon) * 1.5 || 0.01,
    };
  };

  return (
    <View style={styles.container}>
      {/* Stats Bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Time</Text>
          <Text style={styles.statValue}>{formatTime(elapsedSeconds)}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Distance</Text>
          <Text style={styles.statValue}>{formatDistance(distanceMeters)}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Pace</Text>
          <Text style={styles.statValue}>{formatPace(currentPace)}</Text>
        </View>
      </View>

      {/* Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={getMapCoordinates()}
        region={getMapCoordinates()}
        showsUserLocation={true}
        showsMyLocationButton={true}
        mapType="standard"
        customMapStyle={[
          {
            elementType: 'geometry',
            stylers: [{ color: '#242f3e' }],
          },
          {
            elementType: 'labels.text.fill',
            stylers: [{ color: '#746855' }],
          },
          {
            elementType: 'labels.text.stroke',
            stylers: [{ color: '#242f3e' }],
          },
        ]}
      >
        {runData.points.length > 1 && (
          <Polyline
            coordinates={runData.points.map(point => ({
              latitude: point.lat,
              longitude: point.lon,
            }))}
            strokeColor="#00D4AA"
            strokeWidth={4}
          />
        )}
      </MapView>

      {/* Stop Button */}
      <TouchableOpacity
        style={styles.stopButton}
        onPress={handleStopRun}
        activeOpacity={0.8}
      >
        <Text style={styles.stopButtonText}>Stop Run</Text>
      </TouchableOpacity>
    </View>
  );
};

// Get window dimensions but only use what we need
const windowDimensions = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  map: {
    flex: 1,
  },
  stopButton: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: '#FF3B30',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  stopButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default RunningScreen; 