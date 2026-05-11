import React from 'react';
import { createNativeStackNavigator, NativeStackNavigationOptions } from '@react-navigation/native-stack';
import BottomTabNavigator from './BottomTabNavigator';
import NewRecordScreen from '../screens/NewRecordScreen';
import RecordDetailScreen from '../screens/RecordDetailScreen';
import StatsScreen from '../screens/StatsScreen';
import EditRecordScreen from '../screens/EditRecordScreen';
import { RootStackParamList } from './types';
import { lightTheme } from '../constants/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  const defaultScreenOptions: NativeStackNavigationOptions = {
    headerStyle: {
      backgroundColor: lightTheme.card,
    },
    headerTitleStyle: {
      fontWeight: 'bold',
      color: lightTheme.text,
    },
    headerTintColor: lightTheme.primary,
    animation: 'slide_from_right',
  };

  return (
    <Stack.Navigator
      screenOptions={defaultScreenOptions}
    >
      <Stack.Screen
        name="MainTabs"
        component={BottomTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="NewRecord"
        component={NewRecordScreen}
        options={{
          headerShown: false,
          animation: 'slide_from_bottom',
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="RecordDetail"
        component={RecordDetailScreen}
        options={{
          title: '记录详情',
          headerBackTitle: '返回',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="Stats"
        component={StatsScreen}
        options={{
          title: '我的统计',
          headerBackTitle: '返回',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="EditRecord"
        component={EditRecordScreen}
        options={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      />
    </Stack.Navigator>
  );
};

export default RootNavigator;
