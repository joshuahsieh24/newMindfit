import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { config, getApiUrl } from '../lib/config';

class PushNotificationService {
  private static instance: PushNotificationService;
  private expoPushToken: string | null = null;

  private constructor() {}

  static getInstance(): PushNotificationService {
    if (!PushNotificationService.instance) {
      PushNotificationService.instance = new PushNotificationService();
    }
    return PushNotificationService.instance;
  }

  /**
   * Initialize push notifications
   */
  async initialize(): Promise<void> {
    try {
      // Request permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        console.log('Push notification permission not granted');
        return;
      }

      // Get push token
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: 'your-project-id', // Replace with your Expo project ID
      });
      
      this.expoPushToken = token.data;
      console.log('Push token:', this.expoPushToken);

      // Save token to backend
      await this.saveTokenToBackend();

      // Set up notification listener
      this.setupNotificationListener();

    } catch (error) {
      console.error('Error initializing push notifications:', error);
    }
  }

  /**
   * Save push token to backend
   */
  private async saveTokenToBackend(): Promise<void> {
    try {
      if (!this.expoPushToken) return;

      const userId = await AsyncStorage.getItem('userId') || 'default-user';
      
      const response = await fetch(getApiUrl(config.endpoints.pushToken), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userId,
          token: this.expoPushToken,
        }),
      });

      if (response.ok) {
        console.log('Push token saved to backend');
      } else {
        console.error('Failed to save push token to backend');
      }
    } catch (error) {
      console.error('Error saving push token:', error);
    }
  }

  /**
   * Set up notification listener
   */
  private setupNotificationListener(): void {
    Notifications.addNotificationReceivedListener((notification) => {
      console.log('Notification received:', notification);
    });

    Notifications.addNotificationResponseReceivedListener((response) => {
      console.log('Notification response:', response);
      // Handle notification tap
      this.handleNotificationTap(response);
    });
  }

  /**
   * Handle notification tap
   */
  private handleNotificationTap(response: Notifications.NotificationResponse): void {
    // You can navigate to specific screens based on notification data
    console.log('Notification tapped:', response);
  }

  /**
   * Get current push token
   */
  getPushToken(): string | null {
    return this.expoPushToken;
  }

  /**
   * Schedule a local notification (for testing)
   */
  async scheduleLocalNotification(title: string, body: string, seconds: number = 5): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: title,
        body: body,
      },
      trigger: { 
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds 
      },
    });
  }
}

export default PushNotificationService; 