import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, ActivityIndicator, Dimensions } from 'react-native';
import { MotiView } from 'moti';
import * as Haptics from 'expo-haptics';
import { config, getApiUrl } from '../lib/config';

interface DailyBoost {
  title: string;
  verse: string;
  message: string;
}

const DailyBoostCard: React.FC = () => {
  const [dailyBoost, setDailyBoost] = useState<DailyBoost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showFullScreen, setShowFullScreen] = useState(false);
  const [currentTopic, setCurrentTopic] = useState('confidence');

  useEffect(() => {
    loadDailyBoost();
  }, []);

  const getTopicForToday = async (): Promise<string> => {
    try {
      const topics = ['confidence', 'encouragement', 'joy', 'relationships', 'strength', 'perseverance', 'faith', 'hope'];
      const today = new Date();
      const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
      return topics[dayOfYear % topics.length];
    } catch (error) {
      console.error('Error getting topic for today:', error);
      return 'confidence';
    }
  };

  const loadDailyBoost = async () => {
    try {
      setIsLoading(true);
      
      // Get topic for today
      const topic = await getTopicForToday();
      setCurrentTopic(topic);
      
      // Only try to fetch from backend if feature is enabled
      if (config.features.enableDailyBoost) {
        const response = await fetch(getApiUrl(config.endpoints.dailyBoost) + `?topic=${topic}`);
        
        if (response.ok) {
          const data = await response.json();
          setDailyBoost(data);
          return;
        }
      }
      
      // Fallback to default boost
      setDailyBoost({
        title: "Daily Boost",
        verse: "Philippians 4:13",
        message: "I can do all things through Christ who strengthens me. Remember that you are capable of amazing things when you trust in God's plan for your life."
      });
    } catch (error) {
      console.error('Error loading daily boost:', error);
      // Fallback to default boost
      setDailyBoost({
        title: "Daily Boost",
        verse: "Philippians 4:13",
        message: "I can do all things through Christ who strengthens me. Remember that you are capable of amazing things when you trust in God's plan for your life."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCardPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowFullScreen(true);
  };

  const handleCloseFullScreen = () => {
    setShowFullScreen(false);
  };

  const getTopicDisplayName = (topic: string): string => {
    const topicNames: { [key: string]: string } = {
      'confidence': 'Confidence',
      'encouragement': 'Encouragement',
      'joy': 'Joy',
      'relationships': 'Relationships',
      'strength': 'Strength',
      'perseverance': 'Perseverance',
      'faith': 'Faith',
      'hope': 'Hope'
    };
    return topicNames[topic] || topic;
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <ActivityIndicator size="small" color="#00D4AA" />
          <Text style={styles.loadingText}>Loading your daily boost...</Text>
        </View>
      </View>
    );
  }

  if (!dailyBoost) {
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.loadingText}>Unable to load daily boost</Text>
        </View>
      </View>
    );
  }

  return (
    <>
      <View style={styles.container}>
        <TouchableOpacity 
          style={styles.card}
          onPress={handleCardPress}
          activeOpacity={0.8}
          accessible={true}
          accessibilityLabel="Daily boost card, tap to view full screen"
          accessibilityRole="button"
        >
          <View style={styles.header}>
            <Text style={styles.title}>{dailyBoost.title}</Text>
            <Text style={styles.topicBadge}>{getTopicDisplayName(currentTopic)}</Text>
          </View>
          
          <View style={styles.content}>
            <Text style={styles.verseReference}>{dailyBoost.verse}</Text>
            <Text style={styles.message} numberOfLines={3} ellipsizeMode="tail">
              {dailyBoost.message}
            </Text>
          </View>
          
          <Text style={styles.tapHint}>Tap to view full screen</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={showFullScreen}
        animationType="fade"
        presentationStyle="fullScreen"
      >
        <View style={styles.fullScreenContainer}>
          {/* Peaceful gradient background */}
          <View style={styles.backgroundGradient}>
            <View style={styles.backgroundPattern} />
          </View>
          
          {/* Close button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleCloseFullScreen}
            accessible={true}
            accessibilityLabel="Close daily boost"
            accessibilityRole="button"
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          {/* Content */}
          <View style={styles.fullScreenContent}>
            <Text style={styles.fullScreenTitle}>{dailyBoost.title}</Text>
            <Text style={styles.topicBadgeFullScreen}>{getTopicDisplayName(currentTopic)}</Text>
            <Text style={styles.fullScreenMessage}>{dailyBoost.message}</Text>
            <View style={styles.verseContainer}>
              <Text style={styles.fullScreenVerseReference}>— {dailyBoost.verse}</Text>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  topicBadge: {
    fontSize: 12,
    color: '#00D4AA',
    backgroundColor: 'rgba(0, 212, 170, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontWeight: '500',
  },
  content: {
    marginTop: 8,
  },
  verseReference: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
    marginBottom: 8,
  },
  message: {
    fontSize: 16,
    color: '#EBEBF5',
    lineHeight: 24,
  },
  tapHint: {
    fontSize: 12,
    color: '#8E8E93',
    fontStyle: 'italic',
    marginTop: 12,
    textAlign: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 8,
  },
  fullScreenContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#1a1a2e',
  },
  backgroundPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    opacity: 0.1,
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  fullScreenContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 120,
    paddingBottom: 60,
  },
  fullScreenTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 20,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  topicBadgeFullScreen: {
    fontSize: 16,
    color: '#00D4AA',
    backgroundColor: 'rgba(0, 212, 170, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    fontWeight: '600',
    marginBottom: 30,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  fullScreenMessage: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 32,
    marginBottom: 40,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  verseContainer: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    maxWidth: width * 0.8,
  },
  fullScreenVerseReference: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    opacity: 0.9,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

export default DailyBoostCard; 