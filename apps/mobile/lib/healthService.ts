import { getApiUrl } from './config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAuthHeaders } from './supabase';

export interface WeightData {
  weight: number;
  takenAt: Date;
}

export class HealthService {
  static async requestPermissions(): Promise<boolean> {
    try {
      // For Expo Go, we'll simulate the permission request
      // In a real app with development build, this would use HealthKit
      console.log('Requesting Apple Health permissions...');
      
      // Check if we've already asked for permission
      const hasAsked = await AsyncStorage.getItem('health_permission_asked');
      
      if (!hasAsked) {
        // Simulate permission dialog
        return new Promise((resolve) => {
          // In a real app, this would show the HealthKit permission dialog
          setTimeout(() => {
            AsyncStorage.setItem('health_permission_asked', 'true');
            resolve(true); // For demo purposes, always grant permission
          }, 1000);
        });
      }
      
      return true;
    } catch (error) {
      console.error('Error requesting health permissions:', error);
      return false;
    }
  }

  static async getLatestWeight(): Promise<WeightData | null> {
    try {
      // For Expo Go, we'll use stored weight data or generate realistic mock data
      const storedWeight = await AsyncStorage.getItem('mock_weight');
      
      if (storedWeight) {
        const weightData = JSON.parse(storedWeight);
        return {
          weight: weightData.weight,
          takenAt: new Date(weightData.takenAt),
        };
      } else {
        // Generate realistic mock weight data
        const mockWeight = 175.5 + Math.random() * 10; // Random weight between 175-185
        const weightData = {
          weight: mockWeight,
          takenAt: new Date().toISOString(),
        };
        
        await AsyncStorage.setItem('mock_weight', JSON.stringify(weightData));
        
        return {
          weight: weightData.weight,
          takenAt: new Date(weightData.takenAt),
        };
      }
    } catch (error) {
      console.error('Error getting weight from Health:', error);
      return null;
    }
  }

  static async syncWeightToBackend(weightData: WeightData): Promise<boolean> {
    try {
      // Import config here to avoid circular dependency
      const { config } = await import('./config');
      
      // Skip if backend is disabled
      if (!config.features.enableBackend) {
        console.log('Backend disabled, skipping weight sync');
        return true; // Return true to avoid error
      }
      
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/api/v1/weight'), {
        method: 'POST',
        headers: headers as Record<string, string>,
        body: JSON.stringify({
          weight: weightData.weight,
          takenAt: weightData.takenAt.toISOString(),
        }),
      });

      return response.ok;
    } catch (error) {
      console.error('Error syncing weight to backend:', error);
      return false;
    }
  }

  static async getWeightHistory(): Promise<WeightData[]> {
    try {
      // Import config here to avoid circular dependency
      const { config } = await import('./config');
      
      // Skip if backend is disabled
      if (!config.features.enableBackend) {
        console.log('Backend disabled, returning empty weight history');
        return [];
      }
      
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/api/v1/weight/history'), {
        headers: headers as Record<string, string>,
      });
      if (response.ok) {
        const data = await response.json();
        return data.map((item: any) => ({
          weight: item.weight,
          takenAt: new Date(item.takenAt),
        }));
      }
      return [];
    } catch (error) {
      console.error('Error getting weight history:', error);
      return [];
    }
  }

  static async getWeightChange(): Promise<number> {
    try {
      // Import config here to avoid circular dependency
      const { config } = await import('./config');
      
      // Skip if backend is disabled
      if (!config.features.enableBackend) {
        console.log('Backend disabled, returning 0 weight change');
        return 0;
      }
      
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/api/v1/weight/change'), {
        headers: headers as Record<string, string>,
      });
      if (response.ok) {
        return await response.json();
      }
      return 0;
    } catch (error) {
      console.error('Error getting weight change:', error);
      return 0;
    }
  }

  // Method to manually update weight (for testing)
  static async updateMockWeight(weight: number): Promise<void> {
    const weightData = {
      weight: weight,
      takenAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem('mock_weight', JSON.stringify(weightData));
  }
} 