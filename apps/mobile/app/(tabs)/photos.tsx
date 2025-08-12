import React from 'react';
import { SafeAreaView } from 'react-native';
import ProgressPhotosScreen from '../../components/ProgressPhotosScreen';

export default function PhotosScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <ProgressPhotosScreen />
    </SafeAreaView>
  );
} 