import React from 'react';
import { View, StyleSheet } from 'react-native';
import WorkoutLogScreen from './WorkoutLogScreen';

interface WorkoutsPageProps {
  onBack?: () => void;
}

const WorkoutsPage: React.FC<WorkoutsPageProps> = ({ onBack }) => {
  const handleBack = onBack || (() => {
    // Default empty function if onBack is not provided
    console.log('Back button pressed');
  });

  return (
    <View style={styles.container}>
      <WorkoutLogScreen onBack={handleBack} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});

export default WorkoutsPage; 