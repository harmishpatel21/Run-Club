import React from 'react';
import { NavigationContainer, DefaultTheme, Theme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text } from 'react-native';

import RunScreen from './src/screens/RunScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import FriendsScreen from './src/screens/FriendsScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';

// Ensure background task is registered on app start
import './src/location/tasks';
import './src/background/sync';
import { useEffect } from 'react';
import { registerRunSyncBackgroundFetchAsync } from './src/background/sync';

const Tab = createBottomTabNavigator();

const theme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#ffffff',
    primary: '#0a84ff',
    card: '#f6f8fa',
    text: '#11181c',
    border: '#e6e8eb',
    notification: '#ff453a',
  },
};

export default function App() {
  useEffect(() => {
    registerRunSyncBackgroundFetchAsync();
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={theme}>
        <StatusBar style="dark" />
        <Tab.Navigator
          screenOptions={{
            headerTitleAlign: 'center',
            tabBarActiveTintColor: theme.colors.primary,
          }}
        >
          <Tab.Screen name="Run" component={RunScreen} />
          <Tab.Screen name="History" component={HistoryScreen} />
          <Tab.Screen name="Friends" component={FriendsScreen} />
          <Tab.Screen name="Leaderboard" component={LeaderboardScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
