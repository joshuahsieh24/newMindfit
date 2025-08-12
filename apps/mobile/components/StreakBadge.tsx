import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const StreakBadge: React.FC = () => {
  const [streak, setStreak] = useState(5); // Default streak

  useEffect(() => {
    loadStreak();
  }, []);

  const loadStreak = async () => {
    try {
      const storedStreak = await AsyncStorage.getItem('user_streak');
      if (storedStreak) {
        setStreak(parseInt(storedStreak, 10));
      }
    } catch (error) {
      console.error('Error loading streak:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.streakIcon}>🔥</Text>
      <Text style={styles.streakText}>{streak}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2C2C2E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#3A3A3C',
  },
  streakIcon: {
    fontSize: 12,
    marginRight: 6,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default StreakBadge; 