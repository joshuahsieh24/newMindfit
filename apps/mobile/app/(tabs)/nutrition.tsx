import React from 'react';
import { SafeAreaView } from 'react-native';
import NutritionPage from '../../components/NutritionPage';

export default function NutritionScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <NutritionPage />
    </SafeAreaView>
  );
} 