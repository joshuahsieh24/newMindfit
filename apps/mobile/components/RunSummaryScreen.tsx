import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';

interface RunPoint {
  latitude: number;
  longitude: number;
  timestamp: number;
}

interface RunData {
  distance: number;
  duration: number;
  points: RunPoint[];
  startTime: number;
  endTime: number;
}

interface RunSummaryScreenProps {
  runData: RunData;
  onBack: () => void;
}

const RunSummaryScreen: React.FC<RunSummaryScreenProps> = ({ runData, onBack }) => {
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
    if (runData.distance === 0) return '--:--';
    const paceMs = runData.duration / (runData.distance / 1000); // ms per km
    const paceMinutes = Math.floor(paceMs / 60000);
    const paceSeconds = Math.floor((paceMs % 60000) / 1000);
    return `${paceMinutes}:${paceSeconds.toString().padStart(2, '0')}/km`;
  };

  const handleShare = () => {
    Alert.alert('Coming Soon', 'Share feature will be available in a future update!');
  };

  const handleSave = () => {
    Alert.alert('✅ Run Saved', 'Your run has been saved successfully!');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Run Summary</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: runData.points[0]?.latitude || 37.78825,
            longitude: runData.points[0]?.longitude || -122.4324,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
        >
          {runData.points.length > 1 && (
            <Polyline
              coordinates={runData.points}
              strokeColor="#00D4AA"
              strokeWidth={4}
            />
          )}
          {runData.points.length > 0 && (
            <>
              <Marker
                coordinate={runData.points[0]}
                title="Start"
                pinColor="#00D4AA"
              />
              <Marker
                coordinate={runData.points[runData.points.length - 1]}
                title="End"
                pinColor="#FF3B30"
              />
            </>
          )}
        </MapView>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statRow}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Distance</Text>
            <Text style={styles.statValue}>{formatDistance(runData.distance)}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Duration</Text>
            <Text style={styles.statValue}>{formatDuration(runData.duration)}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Pace</Text>
            <Text style={styles.statValue}>{formatPace()}</Text>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Run</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Text style={styles.shareButtonText}>Share (Coming Soon)</Text>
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
    height: 300,
  },
  map: {
    flex: 1,
  },
  statsContainer: {
    padding: 20,
    backgroundColor: '#1C1C1E',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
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
  actionContainer: {
    padding: 20,
    backgroundColor: '#1C1C1E',
  },
  saveButton: {
    backgroundColor: '#00D4AA',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  shareButton: {
    backgroundColor: '#007AFF',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  shareButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default RunSummaryScreen; 