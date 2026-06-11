import React, { useState, useContext, useMemo } from 'react';
import { View, TextInput, StyleSheet, Alert } from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import { login as loginAPI } from '../api/auth';
import { AuthContext } from '../context/AuthContext';
import useAppTheme from '../theme/ThemeProvider';

import AppScreen from '../components/AppScreen';
import AppText from '../components/AppText';

export default function LoginScreen({ navigation }) {
  const colors = useAppTheme();

  const { setAuthToken } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const styles = useMemo(() => createStyles(colors), [colors]);

  const handleLogin = async () => {
    try {
      if (!email || !password) {
        Alert.alert('Error', 'All fields are required');
        return;
      }

      setLoading(true);

      const res = await loginAPI({ email, password });
      const token = res?.token;

      if (!token) {
        Alert.alert('Error', 'Token not received from server');
        return;
      }

      await setAuthToken(token);

      Alert.alert('Success', 'Login Successful');
      navigation.replace('MainApp');
    } catch (error) {
      console.log('Login error:', error?.response?.data || error.message);
      Alert.alert('Error', error?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppScreen style={styles.container}>
      <AppText style={styles.title}>Login</AppText>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        style={styles.input}
        placeholderTextColor={colors.placeholder}
      />

      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
        placeholderTextColor={colors.placeholder}
      />

      <PrimaryButton
        title={loading ? 'Logging in...' : 'Login'}
        onPress={handleLogin}
        disabled={!email || !password || loading}
      />

      <AppText style={{ textAlign: 'center', marginTop: 20 }}>
        Dont have an account?{' '}
        <AppText
          style={{ color: 'blue' }}
          onPress={() => navigation.navigate('Register')}
        >
          Register
        </AppText>
      </AppText>
    </AppScreen>
  );
}

const createStyles = colors =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      padding: 20,
    },

    title: {
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 20,
      color: colors.text,
    },

    input: {
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      padding: 12,
      borderRadius: 10,
      marginBottom: 10,
      color: colors.text,
    },
  });
