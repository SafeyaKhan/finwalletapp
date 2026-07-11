import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import AppTabs from './AppTabs';
import RegisterScreen from '../screens/RegisterScreen';
import AddCardScreen from '../screens/AddCardScreen';
import PaymentMethodsScreen from '../screens/PaymentMethodsScreen';
import SendMoneyScreen from '../screens/SendMoneyScreen';
import SettingsScreen from '../screens/SettingScreen';
import CardsScreen from '../screens/CardsScreen';
import RequestMoneyScreen from '../screens/RequestMoneyScreen';
const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Authentication Stack */}
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />

      {/* Main App Stack */}
      <Stack.Screen name="MainApp" component={AppTabs} />

      {/* Payment Stack (Modal style) */}
      <Stack.Group screenOptions={{ presentation: 'modal' }}>
        <Stack.Screen name="AddCard" component={AddCardScreen} />
        <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Group>

      {/* SendMoney Stack */}
      <Stack.Screen
        name="SendMoney"
        component={SendMoneyScreen}
        options={{ animationEnabled: true }}
      />
      <Stack.Screen
        name="RequestMoney"
        component={RequestMoneyScreen}
        options={{ animationEnabled: true }}
      />
      <Stack.Screen name="Cards" component={CardsScreen} />
    </Stack.Navigator>
  );
}
