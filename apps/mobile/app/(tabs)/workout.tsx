import React from 'react';
import { SafeAreaView } from 'react-native';
import WorkoutLogScreen from '../../components/WorkoutLogScreen';
import { useRouter } from 'expo-router';

export default function WorkoutScreen() {
  const router = useRouter();

  const handleBack = () => {
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <WorkoutLogScreen onBack={handleBack} />
    </SafeAreaView>
  );
} 