import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Animated, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { MotiView } from 'moti';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiUrl } from '../lib/config';

interface PlateData {
  protein: boolean;
  vegetable: boolean;
  grain: boolean;
  hydrate: boolean;
}

interface DailyHabitPlateProps {
  style?: any;
}

const { width: screenWidth } = Dimensions.get('window');

const DailyHabitPlate: React.FC<DailyHabitPlateProps> = ({ style }) => {
  const [plateData, setPlateData] = useState<PlateData>({
    protein: false,
    vegetable: false,
    grain: false,
    hydrate: false,
  });
  const [isGlowing, setIsGlowing] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [streak, setStreak] = useState(0);
  const [showIdeaLink, setShowIdeaLink] = useState(false);
  const [recipeIdea, setRecipeIdea] = useState('');
  const [scaleAnim] = useState(new Animated.Value(1));

  const completedCount = Object.values(plateData).filter(Boolean).length;
  const totalHabits = Object.keys(plateData).length;
  const progressPercentage = (completedCount / totalHabits) * 100;

  useEffect(() => {
    loadTodayPlate();
    loadStreak();
  }, []);

  useEffect(() => {
    if (completedCount === totalHabits && !isGlowing) {
      triggerGlow();
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }
  }, [completedCount, totalHabits]);

  const loadTodayPlate = async () => {
    try {
      const today = new Date().toDateString();
      const savedData = await AsyncStorage.getItem(`plate_${today}`);
      if (savedData) {
        setPlateData(JSON.parse(savedData));
      }
    } catch (error) {
      console.log('Error loading plate data:', error);
    }
  };

  const loadStreak = async () => {
    try {
      const savedStreak = await AsyncStorage.getItem('nutrition_streak');
      if (savedStreak) {
        setStreak(parseInt(savedStreak));
      }
    } catch (error) {
      console.log('Error loading streak:', error);
    }
  };

  const savePlate = async (data: PlateData) => {
    try {
      const today = new Date().toDateString();
      await AsyncStorage.setItem(`plate_${today}`, JSON.stringify(data));
    } catch (error) {
      console.log('Error saving plate data:', error);
    }
  };

  const updateStreak = async () => {
    try {
      const today = new Date().toDateString();
      const lastCheckDate = await AsyncStorage.getItem('nutrition_last_check_date');
      
      if (lastCheckDate !== today) {
        const newStreak = streak + 1;
        setStreak(newStreak);
        await AsyncStorage.setItem('nutrition_streak', newStreak.toString());
        await AsyncStorage.setItem('nutrition_last_check_date', today);
      }
    } catch (error) {
      console.log('Error updating streak:', error);
    }
  };

  const triggerGlow = () => {
    setIsGlowing(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Animate the plate
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => setIsGlowing(false), 2000);
  };

  const getMissingHabit = (): string | null => {
    if (!plateData.protein) return 'protein';
    if (!plateData.vegetable) return 'vegetable';
    if (!plateData.grain) return 'grain';
    if (!plateData.hydrate) return 'hydrate';
    return null;
  };

  const shouldShowIdeaLink = (): boolean => {
    const missingHabit = getMissingHabit();
    return missingHabit !== null && completedCount >= 2;
  };

  const getRecipeIdea = async () => {
    const missingHabit = getMissingHabit();
    if (!missingHabit) return;

    try {
      const response = await fetch(getApiUrl('/api/nutrition/idea'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ missingHabit }),
      });

      if (response.ok) {
        const data = await response.json();
        setRecipeIdea(data.idea);
        setShowIdeaLink(true);
      }
    } catch (error) {
      console.log('Error fetching recipe idea:', error);
    }
  };

  const toggleHabit = async (habit: keyof PlateData) => {
    const updatedData = {
      ...plateData,
      [habit]: !plateData[habit],
    };

    // Enhanced dopamine hits based on progress
    const newCompletedCount = Object.values(updatedData).filter(Boolean).length;

    if (updatedData[habit]) {
      // Completing a habit
      if (newCompletedCount === totalHabits) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        updateStreak();
        console.log('🎉 All habits completed!');
      } else if (newCompletedCount === 1) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        console.log('✅ First habit completed!');
      } else if (newCompletedCount === Math.ceil(totalHabits / 2)) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        console.log('🔥 Halfway there!');
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        console.log('✅ Habit completed!');
      }
    } else {
      // Unchecking a habit
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      console.log('↩️ Habit unchecked');
    }

    await savePlate(updatedData);
  };

  const renderHabitItem = (habit: keyof PlateData, label: string, icon: string, color: string) => (
    <MotiView
      key={habit}
      from={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', damping: 15 }}
      style={styles.habitItem}
    >
      <TouchableOpacity
        style={[
          styles.habitButton,
          plateData[habit] && { backgroundColor: color },
        ]}
        onPress={() => toggleHabit(habit)}
        activeOpacity={0.8}
      >
        <MotiView
          animate={{ 
            scale: plateData[habit] ? 1.2 : 1,
            rotate: plateData[habit] ? '360deg' : '0deg'
          }}
          transition={{ type: 'spring', damping: 15 }}
        >
          <Ionicons 
            name={plateData[habit] ? 'checkmark-circle' : icon as any} 
            size={24} 
            color={plateData[habit] ? '#FFFFFF' : '#8E8E93'} 
          />
        </MotiView>
        <Text style={[
          styles.habitLabel,
          plateData[habit] && { color: '#FFFFFF', fontWeight: 'bold' }
        ]}>
          {label}
        </Text>
      </TouchableOpacity>
    </MotiView>
  );

  const renderConfetti = () => (
    <MotiView
      from={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0 }}
      style={styles.confettiContainer}
    >
      {[...Array(20)].map((_, i) => (
        <MotiView
          key={i}
          from={{ 
            translateY: -100,
            translateX: Math.random() * screenWidth,
            opacity: 1,
            scale: 1
          }}
          animate={{ 
            translateY: 600,
            translateX: Math.random() * screenWidth,
            opacity: 0,
            scale: 0
          }}
          transition={{ 
            type: 'timing',
            duration: 2000,
            delay: i * 100
          }}
          style={[
            styles.confetti,
            { backgroundColor: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1'][i % 4] }
          ]}
        />
      ))}
    </MotiView>
  );

  return (
    <View style={[styles.container, style]}>
      {/* Confetti overlay */}
      {showConfetti && renderConfetti()}

      {/* Streak Badge */}
      <MotiView
        from={{ scale: 0 }}
        animate={{ scale: 1 }}
        style={styles.streakBadge}
      >
        <Ionicons name="flame" size={16} color="#FFD700" />
        <Text style={styles.streakText}>{streak} day streak!</Text>
      </MotiView>

      <Animated.View 
        style={[
          styles.plateContainer,
          { transform: [{ scale: scaleAnim }] }
        ]}
      >
        <Text style={styles.title}>Daily Habit-Plate</Text>
        
        {/* Progress Circle */}
        <View style={styles.progressContainer}>
          <View style={styles.progressCircle}>
            <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
            <Text style={styles.progressText}>
              {completedCount}/{totalHabits}
            </Text>
          </View>
        </View>

        {/* Habits Grid */}
        <View style={styles.habitsContainer}>
          {renderHabitItem('protein', 'Protein', 'nutrition', '#FF6B6B')}
          {renderHabitItem('vegetable', 'Vegetable', 'leaf', '#4ECDC4')}
          {renderHabitItem('grain', 'Whole-grain', 'restaurant', '#FFD93D')}
          {renderHabitItem('hydrate', 'Hydration', 'water', '#45B7D1')}
        </View>

        {/* Encouragement Message */}
        <MotiView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          style={styles.encouragementContainer}
        >
          {completedCount === 0 && (
            <Text style={styles.encouragementText}>Start your healthy day! 🌟</Text>
          )}
          {completedCount === 1 && (
            <Text style={styles.encouragementText}>Great start! Keep going! 💪</Text>
          )}
          {completedCount === 2 && (
            <Text style={styles.encouragementText}>Halfway there! You're doing amazing! 🔥</Text>
          )}
          {completedCount === 3 && (
            <Text style={styles.encouragementText}>Almost there! One more to go! ⭐</Text>
          )}
          {completedCount === 4 && (
            <Text style={styles.encouragementText}>Perfect! You've completed your plate! 🎉</Text>
          )}
        </MotiView>

        {/* Recipe Idea Link */}
        {shouldShowIdeaLink() && (
          <TouchableOpacity
            style={styles.ideaLink}
            onPress={getRecipeIdea}
          >
            <Text style={styles.ideaLinkText}>💡 Need inspiration?</Text>
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* Recipe Idea Modal */}
      <Modal
        visible={showIdeaLink}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Recipe Idea</Text>
            <Text style={styles.modalText}>{recipeIdea}</Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowIdeaLink(false)}
            >
              <Text style={styles.modalButtonText}>Thanks!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    padding: 24,
    margin: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  plateContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 24,
    textAlign: 'center',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2C2C2E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD700',
    marginLeft: 4,
  },
  progressContainer: {
    marginBottom: 24,
    alignItems: 'center',
  },
  progressCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#2C2C2E',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  progressFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: '#00D4AA',
    borderRadius: 60,
  },
  progressText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    zIndex: 1,
  },
  habitsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  habitItem: {
    width: '48%',
    marginBottom: 12,
  },
  habitButton: {
    backgroundColor: '#2C2C2E',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  habitLabel: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 8,
    textAlign: 'center',
  },
  encouragementContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  encouragementText: {
    fontSize: 16,
    color: '#00D4AA',
    textAlign: 'center',
    fontWeight: '600',
  },
  ideaLink: {
    marginTop: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#2C2C2E',
    borderRadius: 20,
  },
  ideaLinkText: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  confetti: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    padding: 24,
    margin: 20,
    maxWidth: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 24,
  },
  modalButton: {
    backgroundColor: '#00D4AA',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
  },
});

export default DailyHabitPlate; 