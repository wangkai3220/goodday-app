import AsyncStorage from '@react-native-async-storage/async-storage';
import { Record } from '../types';

const STORAGE_KEY = 'goodday_records';

const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

const getCurrentTimestamp = (): string => {
  return new Date().toISOString();
};

export const getAllRecords = async (): Promise<Record[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data) as Record[];
  } catch (error) {
    console.error('Error getting all records:', error);
    return [];
  }
};

export const getRecordById = async (id: string): Promise<Record | null> => {
  try {
    const records = await getAllRecords();
    return records.find(record => record.id === id) || null;
  } catch (error) {
    console.error('Error getting record by id:', error);
    return null;
  }
};

export const getRecordsByDate = async (date: string): Promise<Record[]> => {
  try {
    const records = await getAllRecords();
    return records.filter(record => record.date === date);
  } catch (error) {
    console.error('Error getting records by date:', error);
    return [];
  }
};

export const getRecordsByDateRange = async (startDate: string, endDate: string): Promise<Record[]> => {
  try {
    const records = await getAllRecords();
    return records.filter(record => {
      return record.date >= startDate && record.date <= endDate;
    });
  } catch (error) {
    console.error('Error getting records by date range:', error);
    return [];
  }
};

export const saveRecord = async (record: Omit<Record, 'id' | 'createdAt' | 'updatedAt'>): Promise<Record> => {
  try {
    const records = await getAllRecords();
    const now = getCurrentTimestamp();
    const newRecord: Record = {
      ...record,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    records.push(newRecord);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    return newRecord;
  } catch (error) {
    console.error('Error saving record:', error);
    throw error;
  }
};

export const updateRecord = async (id: string, updates: Partial<Record>): Promise<Record> => {
  try {
    const records = await getAllRecords();
    const index = records.findIndex(record => record.id === id);
    if (index === -1) {
      throw new Error('Record not found');
    }
    const updatedRecord: Record = {
      ...records[index],
      ...updates,
      updatedAt: getCurrentTimestamp(),
    };
    records[index] = updatedRecord;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    return updatedRecord;
  } catch (error) {
    console.error('Error updating record:', error);
    throw error;
  }
};

export const deleteRecord = async (id: string): Promise<void> => {
  try {
    const records = await getAllRecords();
    const filteredRecords = records.filter(record => record.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filteredRecords));
  } catch (error) {
    console.error('Error deleting record:', error);
    throw error;
  }
};

export const getStreak = async (): Promise<number> => {
  try {
    const records = await getAllRecords();
    if (records.length === 0) return 0;

    const dates = [...new Set(records.map(record => record.date))].sort().reverse();
    
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (!dates.includes(todayStr) && !dates.includes(yesterdayStr)) {
      return 0;
    }

    let streak = 0;
    let checkDate = new Date(today);
    
    while (true) {
      const checkDateStr = checkDate.toISOString().split('T')[0];
      if (dates.includes(checkDateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  } catch (error) {
    console.error('Error calculating streak:', error);
    return 0;
  }
};
