import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import RootNavigator from './src/navigation/RootNavigator';
import { ThemeProvider } from './src/components/ThemeContext';
import { requestNotificationPermissions } from './src/utils/notificationService';
import { RootStackParamList } from './src/navigation/types';

SplashScreen.preventAutoHideAsync();

const AppContent: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  useEffect(() => {
    const setupNotifications = async () => {
      await requestNotificationPermissions();
    };
    setupNotifications();
  }, []);

  return (
    <>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
      <StatusBar style="auto" />
    </>
  );
};

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    'Nunito-Regular': require('./node_modules/@expo-google-fonts/nunito/400Regular/Nunito_400Regular.ttf'),
    'Nunito-Bold': require('./node_modules/@expo-google-fonts/nunito/700Bold/Nunito_700Bold.ttf'),
    'Nunito-SemiBold': require('./node_modules/@expo-google-fonts/nunito/600SemiBold/Nunito_600SemiBold.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
