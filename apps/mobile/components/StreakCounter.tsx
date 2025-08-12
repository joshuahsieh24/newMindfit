import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface StreakCounterProps {
  style?: any;
}

const StreakCounter: React.FC<StreakCounterProps> = ({ style }) => {
  const [streak, setStreak] = useState(0);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    loadStreak();
    checkAndUpdateStreak();
  }, []);

  const loadStreak = async () => {
    try {
      const savedStreak = await AsyncStorage.getItem('mindfit_streak');
      if (savedStreak) {
        setStreak(parseInt(savedStreak));
      }
    } catch (error) {
      console.log('Error loading streak:', error);
    }
  };

  const checkAndUpdateStreak = async () => {
    try {
      const lastCheckDate = await AsyncStorage.getItem('mindfit_last_check_date');
      const today = new Date().toDateString();
      
      if (lastCheckDate !== today) {
        // New day, increment streak
        const newStreak = streak + 1;
        setStreak(newStreak);
        
        // Save new streak and date
        await AsyncStorage.setItem('mindfit_streak', newStreak.toString());
        await AsyncStorage.setItem('mindfit_last_check_date', today);
        
        console.log('🔥 Streak updated to:', newStreak);
      }
    } catch (error) {
      console.log('Error updating streak:', error);
    }
  };

  return (
    <View style={[styles.container, style]}>
      {!imageError ? (
        <Image 
          source={require('../assets/lightning.png')} 
          style={styles.lightningIcon}
          resizeMode="contain"
          onError={() => setImageError(true)}
        />
      ) : (
        <Ionicons name="flash" size={20} color="#FFD700" />
      )}
      <Text style={styles.streakText}>{streak}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  lightningIcon: {
    width: 20,
    height: 20,
  },
  streakText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFD700', // Gold color for streak
  },
});

export default StreakCounter; 