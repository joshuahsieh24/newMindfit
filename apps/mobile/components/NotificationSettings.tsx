import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, Alert } from 'react-native';
import { 
  getNotificationSettings, 
  scheduleNutritionReminder, 
  scheduleDailyBoost, 
  scheduleWorkoutReminder, 
  saveNotificationSettings 
} from '../lib/pushNotifications';

interface NotificationSettingsProps {
  visible: boolean;
  onClose: () => void;
}

const NotificationSettings: React.FC<NotificationSettingsProps> = ({ visible: _visible, onClose: _onClose }) => {
  const [settings, setSettings] = useState({
    nutritionReminder: false,
    dailyBoost: false,
    workoutReminder: false,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const currentSettings = await getNotificationSettings();
      setSettings(currentSettings);
    } catch (error) {
      console.error('Error loading notification settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleSetting = async (setting: keyof typeof settings) => {
    try {
      const newSettings = { ...settings, [setting]: !settings[setting] };
      setSettings(newSettings);

      // Save settings first
      await saveNotificationSettings(newSettings);

      // Schedule or cancel the specific notification
      if (setting === 'nutritionReminder') {
        if (newSettings.nutritionReminder) {
          await scheduleNutritionReminder();
        } else {
          // Cancel only nutrition reminder
          const { cancelScheduledNotificationAsync } = await import('expo-notifications');
          await cancelScheduledNotificationAsync('nutrition_reminder');
        }
      } else if (setting === 'dailyBoost') {
        if (newSettings.dailyBoost) {
          await scheduleDailyBoost();
        } else {
          // Cancel only daily boost
          const { cancelScheduledNotificationAsync } = await import('expo-notifications');
          await cancelScheduledNotificationAsync('daily_boost');
        }
      } else if (setting === 'workoutReminder') {
        if (newSettings.workoutReminder) {
          await scheduleWorkoutReminder();
        } else {
          // Cancel only workout reminder
          const { cancelScheduledNotificationAsync } = await import('expo-notifications');
          await cancelScheduledNotificationAsync('workout_reminder');
        }
      }

      Alert.alert(
        newSettings[setting] ? 'Notification Enabled' : 'Notification Disabled',
        newSettings[setting] 
          ? `You'll receive ${setting === 'nutritionReminder' ? 'nutrition' : setting === 'dailyBoost' ? 'daily boost' : 'workout'} reminders!`
          : 'You can re-enable this notification anytime.'
      );
    } catch (error) {
      console.error('Error updating notification settings:', error);
      Alert.alert('Error', 'Failed to update notification settings. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading settings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Notification Settings</Text>
      <Text style={styles.description}>
        Stay motivated with helpful reminders throughout your day.
      </Text>

      <View style={styles.settingRow}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>🌱 Nutrition Reminder</Text>
          <Text style={styles.settingDescription}>
            Daily reminder at 6 PM to record your nutrition progress
          </Text>
        </View>
        <Switch
          value={settings.nutritionReminder}
          onValueChange={() => handleToggleSetting('nutritionReminder')}
          trackColor={{ false: '#2C2C2E', true: '#007AFF' }}
          thumbColor={settings.nutritionReminder ? '#FFFFFF' : '#8E8E93'}
        />
      </View>

      <View style={styles.settingRow}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>💪 Daily Boost</Text>
          <Text style={styles.settingDescription}>
            Morning motivation with faith-based encouragement at 8 AM
          </Text>
        </View>
        <Switch
          value={settings.dailyBoost}
          onValueChange={() => handleToggleSetting('dailyBoost')}
          trackColor={{ false: '#2C2C2E', true: '#007AFF' }}
          thumbColor={settings.dailyBoost ? '#FFFFFF' : '#8E8E93'}
        />
      </View>

      <View style={styles.settingRow}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>💪 Workout Reminder</Text>
          <Text style={styles.settingDescription}>
            Afternoon reminder at 5 PM to log your workout
          </Text>
        </View>
        <Switch
          value={settings.workoutReminder}
          onValueChange={() => handleToggleSetting('workoutReminder')}
          trackColor={{ false: '#2C2C2E', true: '#007AFF' }}
          thumbColor={settings.workoutReminder ? '#FFFFFF' : '#8E8E93'}
        />
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>ℹ️ About Notifications</Text>
        <Text style={styles.infoText}>
          • Notifications help you build healthy habits{'\n'}
          • You can change these settings anytime{'\n'}
          • Notifications are sent locally on your device{'\n'}
          • No data is shared with external services{'\n'}
          • Make sure notifications are enabled in iOS Settings
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  description: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
    marginBottom: 24,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    color: '#8E8E93',
    lineHeight: 16,
  },
  infoSection: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#1C1C1E',
    borderRadius: 8,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#8E8E93',
    lineHeight: 18,
  },
  loadingText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
  },
});

export default NotificationSettings; 