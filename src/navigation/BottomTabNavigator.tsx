import React, { useEffect, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import CalendarScreen from '../screens/CalendarScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { TabParamList } from './types';
import { getPreference } from '../store/preferenceStore';

const Tab = createBottomTabNavigator<TabParamList>();

const BottomTabNavigator = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    loadThemePreference();
  }, []);

  const loadThemePreference = async () => {
    try {
      const prefs = await getPreference();
      setIsDark(prefs.theme === 'dark');
    } catch (error) {
      console.error('Error loading theme preference:', error);
    }
  };

  const tabBarStyle = {
    backgroundColor: isDark ? '#1A1A2E' : '#FFFFFF',
    borderTopWidth: 1 as const,
    borderTopColor: isDark ? '#2A2A4E' : '#F0F0F0',
    paddingBottom: 20,
    paddingTop: 10,
    height: 80,
  };

  const primaryColor = '#FF8C6B';
  const inactiveColor = '#999999';

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle,
        tabBarActiveTintColor: primaryColor,
        tabBarInactiveTintColor: inactiveColor,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500' as const,
        },
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: '首页',
          tabBarIcon: ({ color }) => (
            <Text style={[styles.icon, { color }]}>🏠</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{
          tabBarLabel: '日历',
          tabBarIcon: ({ color }) => (
            <Text style={[styles.icon, { color }]}>📅</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: '我的',
          tabBarIcon: ({ color }) => (
            <Text style={[styles.icon, { color }]}>👤</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  icon: {
    fontSize: 24,
  },
});

export default BottomTabNavigator;
