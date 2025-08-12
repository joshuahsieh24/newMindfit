import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Dimensions } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { getApiUrl } from '../lib/config';

interface RunPoint {
  latitude: number;
  longitude: number;
  timestamp: number;
}

interface RunTrackingScreenProps {
  onRunComplete: (runData: any) => void;
  onBack: () => void;
}

const RunTrackingScreen: React.FC<RunTrackingScreenProps> = ({ onRunComplete, onBack }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [runPoints, setRunPoints] = useState<RunPoint[]>([]);
  const [distance, setDistance] = useState(0);
  const [duration, setDuration] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [currentLocation, setCurrentLocation] = useState<Location.LocationObject | null>(null);
  const mapRef = useRef<MapView>(null);
  const locationSubscription = useRef<Location.LocationSubscription | null>(null);

  useEffect(() => {
    return () => {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
      }
    };
  }, []);

  // Continuous timer effect
  useEffect(() => {
    let timerInterval: NodeJS.Timeout | null = null;
    
    if (isRunning && startTime) {
      timerInterval = setInterval(() => {
        setDuration(Date.now() - startTime);
      }, 1000);
    }

    return () => {
      if (timerInterval) {
        clearInterval(timerInterval);
      }
    };
  }, [isRunning, startTime]);

  const haversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c * 1000; // Convert to meters
  };

  const startRun = async () => {
    try {
      // Request location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Location permission is required to track your run.');
        return;
      }

      // Get initial location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setCurrentLocation(location);
      setIsRunning(true);
      setStartTime(Date.now());
      setRunPoints([{
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: Date.now(),
      }]);

      // Start location tracking
      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Update every 5 seconds
          distanceInterval: 10, // Update every 10 meters
        },
        (newLocation) => {
          setCurrentLocation(newLocation);
          
          const newPoint: RunPoint = {
            latitude: newLocation.coords.latitude,
            longitude: newLocation.coords.longitude,
            timestamp: Date.now(),
          };

          setRunPoints(prev => {
            const updated = [...prev, newPoint];
            
            // Calculate total distance
            let totalDistance = 0;
            for (let i = 1; i < updated.length; i++) {
              totalDistance += haversineDistance(
                updated[i-1].latitude, updated[i-1].longitude,
                updated[i].latitude, updated[i].longitude
              );
            }
            setDistance(totalDistance);
            
            return updated;
          });

          // Update duration
          if (startTime) {
            setDuration(Date.now() - startTime);
          }
        }
      );

    } catch (error) {
      console.error('Error starting run:', error);
      Alert.alert('Error', 'Failed to start run tracking.');
    }
  };

  const stopRun = async () => {
    try {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
        locationSubscription.current = null;
      }

      setIsRunning(false);

      // Save run data
      const runData = {
        distance,
        duration,
        points: runPoints,
        startTime,
        endTime: Date.now(),
      };

      // Try to save to backend
      try {
        const response = await fetch(getApiUrl('/api/v1/runs/stop'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            distance: distance / 1000, // Convert to kilometers
            duration: duration / 1000, // Convert to seconds
            points: runPoints.map(p => ({
              latitude: p.latitude,
              longitude: p.longitude,
              timestamp: p.timestamp,
            })),
          }),
        });

        if (response.ok) {
          console.log('Run saved to backend');
        }
      } catch (error) {
        console.log('Failed to save run to backend:', error);
      }

      onRunComplete(runData);
    } catch (error) {
      console.error('Error stopping run:', error);
      Alert.alert('Error', 'Failed to stop run.');
    }
  };

  const formatDuration = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}:${(minutes % 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
    }
    return `${minutes}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  const formatDistance = (meters: number): string => {
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(2)}km`;
  };

  const formatPace = (): string => {
    if (distance === 0) return '--:--';
    const paceMs = duration / (distance / 1000); // ms per km
    const paceMinutes = Math.floor(paceMs / 60000);
    const paceSeconds = Math.floor((paceMs % 60000) / 1000);
    return `${paceMinutes}:${paceSeconds.toString().padStart(2, '0')}/km`;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Run Tracking</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={{
            latitude: currentLocation?.coords.latitude || 37.78825,
            longitude: currentLocation?.coords.longitude || -122.4324,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          showsUserLocation={true}
          followsUserLocation={true}
          mapType="standard"
        >
          {runPoints.length > 1 && (
            <Polyline
              coordinates={runPoints}
              strokeColor="#00D4AA"
              strokeWidth={4}
            />
          )}
          {runPoints.length > 0 && (
            <Marker
              coordinate={runPoints[0]}
              title="Start"
              pinColor="#00D4AA"
            />
          )}
        </MapView>
      </View>

      {/* Stats Overlay */}
      <View style={styles.statsContainer}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Distance</Text>
          <Text style={styles.statValue}>{formatDistance(distance)}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Duration</Text>
          <Text style={styles.statValue}>{formatDuration(duration)}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Pace</Text>
          <Text style={styles.statValue}>{formatPace()}</Text>
        </View>
      </View>

      {/* Control Button */}
      <View style={styles.controlContainer}>
        <TouchableOpacity
          style={[styles.controlButton, isRunning ? styles.stopButton : styles.startButton]}
          onPress={isRunning ? stopRun : startRun}
        >
          <Text style={styles.controlButtonText}>
            {isRunning ? 'Stop Run' : 'Start Run'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: '#000',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSpacer: {
    width: 40,
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: '#1C1C1E',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  stat: {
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
  controlContainer: {
    padding: 20,
    backgroundColor: '#1C1C1E',
  },
  controlButton: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#00D4AA',
  },
  stopButton: {
    backgroundColor: '#FF3B30',
  },
  controlButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default RunTrackingScreen; 