import { supabase } from './supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NutritionGoal {
  id?: string;
  user_id?: string;
  date: string;
  met_goal: boolean;
  water_cups: number;
  energy_mood?: string | null; // Allow null for energy mood field
  note?: string;
  created_at?: string;
}

export interface NutritionGoalInput {
  date: string;
  metGoal: boolean;
  waterCups: number;
  note?: string;
}

// Cache nutrition goals in AsyncStorage
const CACHE_KEY_PREFIX = 'nutrition_goal_';

export const getTodayNutritionGoal = async (): Promise<NutritionGoal> => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const stored = await AsyncStorage.getItem(`nutrition_goal_${today}`);
    
    if (stored) {
      return JSON.parse(stored);
    }
    
    // Return default goal for today
    return {
      date: today,
      met_goal: false,
      water_cups: 0,
      energy_mood: null, // Default to null
    };
  } catch (error) {
    console.error('Error getting nutrition goal:', error);
    return {
      date: new Date().toISOString().split('T')[0],
      met_goal: false,
      water_cups: 0,
      energy_mood: null,
    };
  }
};

export const saveNutritionGoal = async (goal: NutritionGoal): Promise<void> => {
  try {
    const today = new Date().toISOString().split('T')[0];
    await AsyncStorage.setItem(`nutrition_goal_${today}`, JSON.stringify(goal));
  } catch (error) {
    console.error('Error saving nutrition goal:', error);
  }
};

export const updateWaterCups = async (cups: number): Promise<void> => {
  try {
    const goal = await getTodayNutritionGoal();
    goal.water_cups = Math.max(0, Math.min(8, cups)); // Clamp between 0-8
    await saveNutritionGoal(goal);
  } catch (error) {
    console.error('Error updating water cups:', error);
  }
};

export const updateEnergyMood = async (mood: string): Promise<void> => {
  try {
    const goal = await getTodayNutritionGoal();
    goal.energy_mood = mood;
    await saveNutritionGoal(goal);
  } catch (error) {
    console.error('Error updating energy mood:', error);
  }
};

export const toggleMetGoal = async (): Promise<void> => {
  try {
    const goal = await getTodayNutritionGoal();
    goal.met_goal = !goal.met_goal;
    await saveNutritionGoal(goal);
  } catch (error) {
    console.error('Error toggling met goal:', error);
  }
};

export const updateNote = async (note: string): Promise<void> => {
  try {
    const goal = await getTodayNutritionGoal();
    goal.note = note;
    await saveNutritionGoal(goal);
  } catch (error) {
    console.error('Error updating note:', error);
  }
};

// Helper function to check if energy mood is logged
export const isEnergyMoodLogged = async (): Promise<boolean> => {
  try {
    const goal = await getTodayNutritionGoal();
    return goal.energy_mood !== null && goal.energy_mood !== undefined;
  } catch (error) {
    console.error('Error checking energy mood:', error);
    return false;
  }
};

// Helper function to get smart tip
export const getSmartTip = async (): Promise<string | null> => {
  try {
    const goal = await getTodayNutritionGoal();
    
    // Show tip if water < 5 cups and mood is 😫
    if (goal.water_cups < 5 && goal.energy_mood === '😫') {
      return "Try an extra glass to boost energy 💧";
    }
    
    return null;
  } catch (error) {
    console.error('Error getting smart tip:', error);
    return null;
  }
};

export const upsertNutritionGoal = async (goal: NutritionGoalInput): Promise<NutritionGoal | null> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.log('No user found, saving to local storage only');
      // Save to local storage only
      const localGoal: NutritionGoal = {
        date: goal.date,
        met_goal: goal.metGoal,
        water_cups: goal.waterCups,
        note: goal.note,
      };
      
      const cacheKey = `${CACHE_KEY_PREFIX}${goal.date}`;
      await AsyncStorage.setItem(cacheKey, JSON.stringify(localGoal));
      return localGoal;
    }

    // Upsert to Supabase
    const { data, error } = await supabase
      .from('nutrition_goals')
      .upsert({
        user_id: user.id,
        date: goal.date,
        met_goal: goal.metGoal,
        water_cups: goal.waterCups,
        note: goal.note,
      }, {
        onConflict: 'user_id,date'
      })
      .select()
      .single();

    if (error) {
      console.error('Error upserting nutrition goal:', error);
      return null;
    }

    const result: NutritionGoal = {
      id: data.id,
      user_id: data.user_id,
      date: data.date,
      met_goal: data.met_goal,
      water_cups: data.water_cups,
      note: data.note,
      created_at: data.created_at,
    };

    // Cache the result
    const cacheKey = `${CACHE_KEY_PREFIX}${goal.date}`;
    await AsyncStorage.setItem(cacheKey, JSON.stringify(result));
    
    return result;
  } catch (error) {
    console.error('Error in upsertNutritionGoal:', error);
    return null;
  }
};

export const updateNutritionGoal = async (updates: Partial<NutritionGoalInput>): Promise<NutritionGoal | null> => {
  try {
    const today = new Date().toDateString();
    const currentGoal = await getTodayNutritionGoal();
    
    if (!currentGoal) {
      // Create new goal if none exists
      return await upsertNutritionGoal({
        date: today,
        metGoal: updates.metGoal ?? false,
        waterCups: updates.waterCups ?? 0,
        note: updates.note ?? '',
      });
    }

    // Update existing goal
    const updatedGoal: NutritionGoalInput = {
      date: today,
      metGoal: updates.metGoal ?? currentGoal.met_goal,
      waterCups: updates.waterCups ?? currentGoal.water_cups,
      note: updates.note ?? currentGoal.note,
    };

    return await upsertNutritionGoal(updatedGoal);
  } catch (error) {
    console.error('Error in updateNutritionGoal:', error);
    return null;
  }
};

export const getNutritionGoalsForDateRange = async (startDate: string, endDate: string): Promise<NutritionGoal[]> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.log('No user found, cannot fetch from Supabase');
      return [];
    }

    const { data, error } = await supabase
      .from('nutrition_goals')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false });

    if (error) {
      console.error('Error fetching nutrition goals:', error);
      return [];
    }

    return data.map(item => ({
      id: item.id,
      user_id: item.user_id,
      date: item.date,
      met_goal: item.met_goal,
      water_cups: item.water_cups,
      note: item.note,
      created_at: item.created_at,
    }));
  } catch (error) {
    console.error('Error in getNutritionGoalsForDateRange:', error);
    return [];
  }
};

export const clearNutritionCache = async (): Promise<void> => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const nutritionKeys = keys.filter(key => key.startsWith(CACHE_KEY_PREFIX));
    await AsyncStorage.multiRemove(nutritionKeys);
  } catch (error) {
    console.error('Error clearing nutrition cache:', error);
  }
}; 