import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import * as Location from 'expo-location';

interface RunsTabProps {
  onNavigateToRun: (runData: any) => void;
}

const RunsTab: React.FC<RunsTabProps> = ({ onNavigateToRun }) => {
  const [isStarting, setIsStarting] = useState(false);

  const requestLocationPermission = async (): Promise<boolean> => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Location Permission Required',
        'This app needs location access to track your runs. Please enable location permissions in your device settings.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const handleStartRun = async () => {
    try {
      setIsStarting(true);
      
      // Request location permission
      const hasPermission = await requestLocationPermission();
      if (!hasPermission) {
        setIsStarting(false);
        return;
      }

      // Navigate to running screen
      onNavigateToRun({});
      
    } catch (error) {
      console.error('Error starting run:', error);
      Alert.alert('Error', 'Failed to start run. Please try again.');
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Run Tracking</Text>
        <Text style={styles.description}>
          Track your runs with GPS and see your progress over time.
        </Text>

        <TouchableOpacity
          style={[styles.startButton, isStarting && styles.startButtonDisabled]}
          onPress={handleStartRun}
          disabled={isStarting}
          activeOpacity={0.8}
        >
          <Text style={styles.startButtonText}>
            {isStarting ? 'Starting...' : 'Start Run'}
          </Text>
        </TouchableOpacity>

        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>ℹ️ About Run Tracking</Text>
          <Text style={styles.infoText}>
            • GPS tracking for accurate distance{'\n'}
            • Real-time pace and duration{'\n'}
            • Automatic route mapping{'\n'}
            • Save and review your runs
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  startButton: {
    backgroundColor: '#00D4AA',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 40,
    minWidth: 200,
    alignItems: 'center',
    shadowColor: '#00D4AA',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  startButtonDisabled: {
    backgroundColor: '#666666',
    shadowOpacity: 0.1,
  },
  startButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  infoSection: {
    marginTop: 40,
    padding: 20,
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    maxWidth: 300,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  infoText: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
    textAlign: 'center',
  },
});

export default RunsTab;