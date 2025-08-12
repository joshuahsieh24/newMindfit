import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import DailyHabitPlate from './DailyHabitPlate';

const NutritionPage: React.FC = () => {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.centeredContainer}>
        <DailyHabitPlate />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  contentContainer: {
    flexGrow: 1,
    padding: 16,
    paddingTop: 20,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 400, // Ensure there's enough space to center
  },
});

export default NutritionPage; 