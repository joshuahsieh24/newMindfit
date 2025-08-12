import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

declare const console: {
  log: (...args: any[]) => void;
  error: (...args: any[]) => void;
};

// Configure notification behavior for iOS
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export interface NotificationData {
  type: 'nutrition_reminder' | 'daily_boost' | 'workout_reminder';
  title: string;
  body: string;
  data?: Record<string, any>;
}

const NOTIFICATION_IDS = {
  NUTRITION_REMINDER: 'nutrition_reminder',
  DAILY_BOOST: 'daily_boost',
  WORKOUT_REMINDER: 'workout_reminder',
};

export const requestNotificationPermissions = async (): Promise<boolean> => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('Notification permissions not granted');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error requesting notification permissions:', error);
    return false;
  }
};

export const scheduleNutritionReminder = async (): Promise<void> => {
  try {
    // Cancel existing nutrition reminder
    await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_IDS.NUTRITION_REMINDER);
    
    // Schedule for 6 PM daily
    await Notifications.scheduleNotificationAsync({
      identifier: NOTIFICATION_IDS.NUTRITION_REMINDER,
      content: {
        title: '🌱 Nutrition Check-in',
        body: 'How did you do on nutrition today? Don\'t forget to log your energy mood!',
        data: { type: 'nutrition_reminder' },
        sound: 'default',
      },
      trigger: {
        hour: 18,
        minute: 0,
        repeats: true,
      } as any,
    });

    console.log('Nutrition reminder scheduled for 6 PM daily');
  } catch (error) {
    console.error('Error scheduling nutrition reminder:', error);
  }
};

export const scheduleDailyBoost = async (): Promise<void> => {
  try {
    // Cancel existing daily boost
    await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_IDS.DAILY_BOOST);
    
    // Schedule for 8 AM daily
    await Notifications.scheduleNotificationAsync({
      identifier: NOTIFICATION_IDS.DAILY_BOOST,
      content: {
        title: '💪 Daily Boost',
        body: 'Start your day with motivation and faith!',
        data: { type: 'daily_boost' },
        sound: 'default',
      },
      trigger: {
        hour: 8,
        minute: 0,
        repeats: true,
      } as any,
    });

    console.log('Daily boost scheduled for 8 AM daily');
  } catch (error) {
    console.error('Error scheduling daily boost:', error);
  }
};

export const scheduleWorkoutReminder = async (): Promise<void> => {
  try {
    // Cancel existing workout reminder
    await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_IDS.WORKOUT_REMINDER);
    
    // Schedule for 5 PM daily
    await Notifications.scheduleNotificationAsync({
      identifier: NOTIFICATION_IDS.WORKOUT_REMINDER,
      content: {
        title: '💪 Workout Time',
        body: 'Ready to log your workout? Keep up the great work!',
        data: { type: 'workout_reminder' },
        sound: 'default',
      },
      trigger: {
        hour: 17,
        minute: 0,
        repeats: true,
      } as any,
    });

    console.log('Workout reminder scheduled for 5 PM daily');
  } catch (error) {
    console.error('Error scheduling workout reminder:', error);
  }
};

export const setupAllNotifications = async (): Promise<void> => {
  try {
    // Request permissions first
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      console.log('Notification permissions not granted, skipping setup');
      return;
    }

    // Get current settings
    const settings = await getNotificationSettings();
    
    // Schedule only enabled notifications
    if (settings.nutritionReminder) {
      await scheduleNutritionReminder();
    }
    
    if (settings.dailyBoost) {
      await scheduleDailyBoost();
    }
    
    if (settings.workoutReminder) {
      await scheduleWorkoutReminder();
    }

    console.log('All notifications scheduled successfully');
  } catch (error) {
    console.error('Error setting up notifications:', error);
  }
};

export const cancelAllNotifications = async (): Promise<void> => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('All notifications cancelled');
  } catch (error) {
    console.error('Error cancelling notifications:', error);
  }
};

export const getNotificationSettings = async (): Promise<{
  nutritionReminder: boolean;
  dailyBoost: boolean;
  workoutReminder: boolean;
}> => {
  try {
    const stored = await AsyncStorage.getItem('notification_settings');
    if (stored) {
      return JSON.parse(stored);
    }
    
    // Default settings - all disabled
    return {
      nutritionReminder: false,
      dailyBoost: false,
      workoutReminder: false,
    };
  } catch (error) {
    console.error('Error loading notification settings:', error);
    return {
      nutritionReminder: false,
      dailyBoost: false,
      workoutReminder: false,
    };
  }
};

export const saveNotificationSettings = async (settings: {
  nutritionReminder: boolean;
  dailyBoost: boolean;
  workoutReminder: boolean;
}) => {
  try {
    await AsyncStorage.setItem('notification_settings', JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving notification settings:', error);
  }
};

// Handle notification responses - this should be called once during app initialization
export const setNotificationHandler = (handler: (notification: Notifications.Notification) => void) => {
  // Add the new listener
  Notifications.addNotificationReceivedListener(handler);
}; 