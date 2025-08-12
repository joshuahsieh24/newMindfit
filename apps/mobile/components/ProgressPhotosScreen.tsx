import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, Image, ActivityIndicator, Dimensions, Modal, FlatList } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { config, getApiUrl } from '../lib/config';
import { HealthService } from '../lib/healthService';
import { getAuthHeaders } from '../lib/supabase';
import BeforeAfterSlider from './BeforeAfterSlider';

interface Photo {
  id: string;
  key: string;
  getUrl: string;
  takenAt: string;
}

const ProgressPhotosScreen: React.FC = () => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [currentWeight, setCurrentWeight] = useState<number | null>(null);
  const [showBeforeAfter, setShowBeforeAfter] = useState(false);
  const [selectedBeforePhoto, setSelectedBeforePhoto] = useState<Photo | null>(null);
  const [selectedAfterPhoto, setSelectedAfterPhoto] = useState<Photo | null>(null);
  const [hasHealthPermission, setHasHealthPermission] = useState(false);
  const [showPhotoSelector, setShowPhotoSelector] = useState(false);
  const [selectionMode, setSelectionMode] = useState<'before' | 'after' | null>(null);

  useEffect(() => {
    loadPhotos();
    checkHealthPermission();
  }, []);

  const checkHealthPermission = async () => {
    const hasPermission = await HealthService.requestPermissions();
    setHasHealthPermission(hasPermission);
    if (hasPermission) {
      syncWeightFromHealth();
    }
  };

  const syncWeightFromHealth = async () => {
    try {
      const weightData = await HealthService.getLatestWeight();
      if (weightData) {
        setCurrentWeight(weightData.weight);
        const success = await HealthService.syncWeightToBackend(weightData);
        if (success) {
          Alert.alert('Success', 'Weight synced from Apple Health!');
        }
      }
    } catch (error) {
      console.log('Error syncing weight:', error);
    }
  };

  const loadPhotos = async () => {
    try {
      setLoading(true);
      
      // Only try to fetch from backend if feature is enabled
      if (config.features.enablePhotos) {
        const headers = await getAuthHeaders();
        const response = await fetch(getApiUrl(config.endpoints.photos), {
          headers: headers as Record<string, string>,
        });
        if (response.ok) {
          const data = await response.json();
          // Sort photos by date, newest first
          const sortedPhotos = data.sort((a: Photo, b: Photo) => 
            new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime()
          );
          setPhotos(sortedPhotos);
          return;
        }
      }
      
      // Fallback to empty array if backend is not available
      setPhotos([]);
    } catch (error) {
      console.log('Error loading photos:', error);
      setPhotos([]);
    } finally {
      setLoading(false);
    }
  };

  const uploadPhoto = async (imageAsset: ImagePicker.ImagePickerAsset) => {
    try {
      setUploading(true);

      // Only try to upload if backend is enabled
      if (!config.features.enablePhotos) {
        Alert.alert('Feature Disabled', 'Photo upload is currently disabled. The backend is not accessible from your device. Please try again later or contact support.');
        return;
      }

      console.log('Starting photo upload...');
      console.log('Image asset URI:', imageAsset.uri);
      console.log('Backend URL:', config.backendUrl);
      console.log('Presign endpoint:', getApiUrl(config.endpoints.photosPresign));

      // Step 1: Get pre-signed URL from backend
      const headers = await getAuthHeaders();
      console.log('Auth headers:', headers);
      
      const presignUrl = getApiUrl(config.endpoints.photosPresign) + '?mime=image/jpeg';
      console.log('Making request to:', presignUrl);
      
      const presignResponse = await fetch(presignUrl, {
        headers: headers as Record<string, string>,
      });
      
      console.log('Presign response status:', presignResponse.status);
      console.log('Presign response headers:', presignResponse.headers);
      
      if (!presignResponse.ok) {
        const errorText = await presignResponse.text();
        console.log('Presign response error:', errorText);
        throw new Error('Failed to get upload URL');
      }

      const presignData = await presignResponse.json();
      console.log('Presign data:', presignData);
      const { key, putUrl } = presignData;

      // Step 2: Upload image to S3 using pre-signed URL
      console.log('Fetching image blob from:', imageAsset.uri);
      const imageResponse = await fetch(imageAsset.uri);
      const imageBlob = await imageResponse.blob();
      console.log('Image blob size:', imageBlob.size);
      
      console.log('Uploading to S3 URL:', putUrl);
      const uploadResponse = await fetch(putUrl, {
        method: 'PUT',
        body: imageBlob,
        headers: {
          'Content-Type': 'image/jpeg',
        },
      });

      console.log('Upload response status:', uploadResponse.status);
      console.log('Upload response headers:', uploadResponse.headers);

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        console.log('Upload error response:', errorText);
        throw new Error(`Failed to upload image: ${uploadResponse.status} ${uploadResponse.statusText}`);
      }

      console.log('Upload successful, committing to backend...');

      // Step 3: Commit the photo to backend
      const commitResponse = await fetch(getApiUrl(config.endpoints.photosCommit), {
        method: 'POST',
        headers: headers as Record<string, string>,
        body: JSON.stringify({
          key: key,
          takenAt: new Date().toISOString(),
        }),
      });

      console.log('Commit response status:', commitResponse.status);

      if (commitResponse.ok) {
        Alert.alert('Success', 'Photo uploaded successfully!');
        loadPhotos(); // Reload photos
      } else {
        const errorText = await commitResponse.text();
        console.log('Commit error response:', errorText);
        throw new Error('Failed to commit photo');
      }

    } catch (error) {
      console.log('Error uploading photo:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      Alert.alert('Error', `Failed to upload photo: ${errorMessage}`);
    } finally {
      setUploading(false);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'You need to grant camera permissions to take photos.');
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1], // Square aspect ratio
        quality: 0.8,
      });

      if (result.canceled) {
        return;
      }

      if (result.assets && result.assets.length > 0) {
        await uploadPhoto(result.assets[0]);
      }
    } catch (error) {
      console.log('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo.');
    }
  };

  const openPhotoSelector = (mode: 'before' | 'after') => {
    if (photos.length < 2) {
      Alert.alert('Not Enough Photos', 'You need at least 2 photos to create a before/after comparison.');
      return;
    }
    setSelectionMode(mode);
    setShowPhotoSelector(true);
  };

  const selectPhoto = (photo: Photo) => {
    if (selectionMode === 'before') {
      setSelectedBeforePhoto(photo);
      setSelectionMode('after');
    } else if (selectionMode === 'after') {
      setSelectedAfterPhoto(photo);
      setShowPhotoSelector(false);
      setSelectionMode(null);
      setShowBeforeAfter(true);
    }
  };

  const createGif = async () => {
    if (!selectedBeforePhoto || !selectedAfterPhoto) return;

    try {
      // This would call the backend to create a GIF
      // For now, just show a placeholder
      Alert.alert('GIF Creation', 'GIF creation feature coming soon!');
    } catch {
      Alert.alert('Error', 'Failed to create GIF');
    }
  };

  const renderPhotoSelectorItem = ({ item: photo }: { item: Photo }) => (
    <TouchableOpacity
      style={styles.selectorPhotoItem}
      onPress={() => selectPhoto(photo)}
      activeOpacity={0.8}
    >
      <Image source={{ uri: photo.getUrl }} style={styles.selectorPhotoImage} />
      <View style={styles.selectorPhotoOverlay}>
        <Text style={styles.selectorPhotoDate}>
          {new Date(photo.takenAt).toLocaleDateString()}
        </Text>
        <Text style={styles.selectorPhotoTime}>
          {new Date(photo.takenAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Progress Photos</Text>
        {currentWeight && (
          <Text style={styles.weightText}>Current Weight: {currentWeight.toFixed(1)} lb</Text>
        )}
      </View>

      {/* Health Sync Button */}
      {!hasHealthPermission && (
        <TouchableOpacity style={styles.healthButton} onPress={checkHealthPermission}>
          <Ionicons name="fitness" size={20} color="#FFFFFF" />
          <Text style={styles.healthButtonText}>Connect Apple Health</Text>
        </TouchableOpacity>
      )}

      {/* Before/After Button */}
      {photos.length >= 2 && (
        <TouchableOpacity style={styles.beforeAfterButton} onPress={() => openPhotoSelector('before')}>
          <Ionicons name="git-compare" size={20} color="#FFFFFF" />
          <Text style={styles.beforeAfterButtonText}>Create Before/After Comparison</Text>
        </TouchableOpacity>
      )}

      {/* Photos Grid */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color="#00D4AA" style={styles.loading} />
        ) : photos.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="images-outline" size={64} color="#8E8E93" />
            <Text style={styles.emptyStateText}>No progress photos yet</Text>
            <Text style={styles.emptyStateSubtext}>Take your first photo to start tracking your progress</Text>
          </View>
        ) : (
          <View style={styles.photosGrid}>
            {photos.map((photo, _index) => (
              <TouchableOpacity
                key={photo.id}
                style={styles.photoItem}
                onPress={() => {
                  // Show photo in full screen
                  Alert.alert('Photo', `Taken on ${new Date(photo.takenAt).toLocaleDateString()}`);
                }}
                activeOpacity={0.8}
              >
                <Image source={{ uri: photo.getUrl }} style={styles.photoImage} />
                <View style={styles.photoOverlay}>
                  <Text style={styles.photoDate}>
                    {new Date(photo.takenAt).toLocaleDateString()}
                  </Text>
                  <Text style={styles.photoTime}>
                    {new Date(photo.takenAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Take Photo Button */}
      <TouchableOpacity
        style={[styles.takePhotoButton, uploading && styles.takePhotoButtonDisabled]}
        onPress={takePhoto}
        disabled={uploading}
      >
        <Ionicons name="camera" size={32} color="#FFFFFF" />
        <Text style={styles.takePhotoText}>
          {uploading ? 'Uploading...' : 'Take Photo'}
        </Text>
      </TouchableOpacity>

      {/* Photo Selector Modal */}
      <Modal
        visible={showPhotoSelector}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <View style={styles.selectorContainer}>
          <View style={styles.selectorHeader}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                setShowPhotoSelector(false);
                setSelectionMode(null);
              }}
            >
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.selectorTitle}>
              {selectionMode === 'before' ? 'Select Before Photo' : 'Select After Photo'}
            </Text>
            <View style={styles.headerSpacer} />
          </View>

          <FlatList
            data={photos}
            renderItem={renderPhotoSelectorItem}
            keyExtractor={(item) => item.id}
            numColumns={2}
            contentContainerStyle={styles.selectorGrid}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </Modal>

      {/* Before/After Modal */}
      <Modal
        visible={showBeforeAfter}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        {selectedBeforePhoto && selectedAfterPhoto && (
          <BeforeAfterSlider
            beforeImage={selectedBeforePhoto.getUrl}
            afterImage={selectedAfterPhoto.getUrl}
            beforeWeight={currentWeight || 0}
            afterWeight={currentWeight || 0}
            onGifRequest={createGif}
          />
        )}
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => setShowBeforeAfter(false)}
        >
          <Ionicons name="close" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const { width: screenWidth } = Dimensions.get('window');
const photoSize = (screenWidth - 60) / 2; // 2 columns with padding

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  weightText: {
    fontSize: 16,
    color: '#00D4AA',
    fontWeight: '600',
  },
  healthButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 20,
    marginBottom: 16,
    alignItems: 'center',
    gap: 8,
  },
  healthButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  beforeAfterButton: {
    flexDirection: 'row',
    backgroundColor: '#00D4AA',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 20,
    marginBottom: 16,
    alignItems: 'center',
    gap: 8,
  },
  beforeAfterButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loading: {
    marginTop: 50,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 8,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  photoItem: {
    width: photoSize,
    height: photoSize,
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#1C1C1E',
  },
  photoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  photoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 8,
  },
  photoDate: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  photoTime: {
    fontSize: 10,
    color: '#8E8E93',
    marginTop: 2,
  },
  takePhotoButton: {
    flexDirection: 'row',
    backgroundColor: '#00D4AA',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 40,
    margin: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#00D4AA',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  takePhotoButtonDisabled: {
    backgroundColor: '#666666',
    shadowOpacity: 0.1,
  },
  takePhotoText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectorContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  selectorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  selectorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSpacer: {
    width: 40,
  },
  selectorGrid: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  selectorPhotoItem: {
    width: photoSize,
    height: photoSize,
    marginBottom: 16,
    marginHorizontal: 5,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#1C1C1E',
  },
  selectorPhotoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  selectorPhotoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 8,
  },
  selectorPhotoDate: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  selectorPhotoTime: {
    fontSize: 10,
    color: '#8E8E93',
    marginTop: 2,
  },
});

export default ProgressPhotosScreen; 