import React from 'react';
import { Alert, StyleSheet, SafeAreaView } from 'react-native';
import { View, Text, Button, Card } from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { useNavigation } from '@react-navigation/native';
import DailyBoostCard from '../../components/DailyBoostCard';
import StreakCounter from '../../components/StreakCounter';

export default function Home() {
  const navigation = useNavigation();

  const testSupabase = async () => {
    try {
      const { data, error } = await supabase
        .from('exercises')
        .select()
        .limit(1);
      
      Alert.alert(
        'Supabase Test Result',
        JSON.stringify({ data, error }, null, 2)
      );
    } catch {
      Alert.alert('Error', 'Failed to test Supabase connection');
    }
  };

  const handleLogWorkout = () => {
    console.log('Log Workout button pressed');
    try {
      // Simple navigation to workout tab
      (navigation as any).navigate('workout');
      console.log('Navigation to workout attempted');
    } catch (error) {
      console.error('Navigation error:', error);
      Alert.alert('Navigation Error', 'Failed to navigate to workout');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Streak counter positioned absolutely in top right */}
        <View style={styles.streakContainer}>
          <StreakCounter />
        </View>
        
        <Text variant="h1" style={styles.title}>
          MindFit
        </Text>
        
        <Text variant="body" color="muted" style={styles.subtitle}>
          Your Personal Fitness & Faith Journey
        </Text>
        
        {/* Daily Boost Card */}
        <DailyBoostCard />
        
        <Card style={styles.card}>
          <Text variant="h3" style={styles.cardTitle}>
            Welcome Back!
          </Text>
          <Text variant="body" color="secondary" style={styles.cardText}>
            Ready to log your workout and receive your daily boost?
          </Text>
          
          <Button onPress={handleLogWorkout} style={styles.primaryButton}>
            Log Workout
          </Button>
          
          <Button onPress={testSupabase} style={styles.testButton}>
            Test Supabase Connection
          </Button>
        </Card>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000',
  },
  container: {
    flex: 1,
    padding: 24,
    paddingTop: 20, // Reduced top padding since SafeAreaView handles status bar
  },
  streakContainer: {
    position: 'absolute',
    top: 20,
    right: 24,
    zIndex: 1,
  },
  title: {
    textAlign: 'center',
    marginTop: 20, // Reduced from 60
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 48,
  },
  card: {
    marginTop: 24,
  },
  cardTitle: {
    marginBottom: 12,
  },
  cardText: {
    marginBottom: 24,
  },
  primaryButton: {
    marginTop: 16,
    marginBottom: 12,
  },
  testButton: {
    marginTop: 16,
  },
}); 