/**
 * Daily Habits App
 * A simple habit tracking application
 *
 * @format
 */

import React from 'react';
import {StatusBar, useColorScheme} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import AppNavigator from './src/navigation/AppNavigator';
import {HabitProvider} from './src/context/HabitContext';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <HabitProvider>
        <AppNavigator />
      </HabitProvider>
    </SafeAreaProvider>
  );
}

export default App;
