import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserPreference } from '../types';

const STORAGE_KEY = 'goodday_preferences';

const defaultPreferences: UserPreference = {
  reminderEnabled: false,
  reminderTime: '21:00',
  theme: 'light',
  privacyLockEnabled: false,
};

export const getPreference = async (): Promise<UserPreference> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (!data) return defaultPreferences;
    const saved = JSON.parse(data) as Partial<UserPreference>;
    return { ...defaultPreferences, ...saved };
  } catch (error) {
    console.error('Error getting preferences:', error);
    return defaultPreferences;
  }
};

export const savePreference = async (preferences: UserPreference): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch (error) {
    console.error('Error saving preferences:', error);
    throw error;
  }
};

export const updatePreference = async (updates: Partial<UserPreference>): Promise<UserPreference> => {
  try {
    const current = await getPreference();
    const updated = { ...current, ...updates };
    await savePreference(updated);
    return updated;
  } catch (error) {
    console.error('Error updating preferences:', error);
    throw error;
  }
};
