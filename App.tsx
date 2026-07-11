import React from 'react';
import RootNavigator from './src/navigation/RootNavigator';
import { AuthProvider } from './src/context/AuthContext';
import useThemeStore from './src/store/themeStore';
import { StripeProvider } from '@stripe/stripe-react-native';

import {
  NavigationContainer,
  DarkTheme,
  DefaultTheme,
} from '@react-navigation/native';
export default function App() {
  const theme = useThemeStore(state => state.theme);

  return (
    <StripeProvider publishableKey="pk_test_51TrdcQ5Fm3oWh7niZ2UQoQVingTMnhGTcAtSs2sGELIP9JHNWFEI3KKS95LPJf4fODT08pIpcyHoDoA5wwrXgC5600wWwLe7A8">
      <AuthProvider>
        <NavigationContainer
          theme={theme === 'dark' ? DarkTheme : DefaultTheme}
        >
          <RootNavigator />
        </NavigationContainer>
      </AuthProvider>
    </StripeProvider>
  );
}
