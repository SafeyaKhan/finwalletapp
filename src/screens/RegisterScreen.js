import { useState, useContext } from 'react';
import { View, TextInput, StyleSheet, Alert } from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import { register } from '../api/auth';
import { AuthContext } from '../context/AuthContext';
import useAppTheme from '../theme/ThemeProvider';

import AppScreen from '../components/AppScreen';
import AppText from '../components/AppText';

export default function RegisterScreen({ navigation }) {
  const colors = useAppTheme();

  const { setAuthToken } = useContext(AuthContext);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const styles = getStyles(colors);

  const handleRegister = async () => {
    try {
      if (!name || !email || !password) {
        Alert.alert('Error', 'All fields are required');
        return;
      }

      setLoading(true);

      const res = await register({ name, email, password });

      const token = res?.token;

      if (!token) {
        Alert.alert('Error', 'Token not received from server');
        return;
      }

      await setAuthToken(token);

      Alert.alert('Success', 'User Registered Successfully');

      navigation.replace('MainApp');
    } catch (error) {
      console.log('Register error:', error?.response?.data || error.message);

      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Registration failed',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppScreen style={styles.container}>
      <AppText style={styles.title}>Register</AppText>

      <TextInput
        placeholder="Name"
        value={name}
        onChangeText={setName}
        style={[styles.input, { color: colors.text }]}
        placeholderTextColor={colors.placeholder}
      />

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        style={[styles.input, { color: colors.text }]}
        placeholderTextColor={colors.placeholder}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={[styles.input, { color: colors.text }]}
        placeholderTextColor={colors.placeholder}
      />

      <PrimaryButton
        title={loading ? 'Registering...' : 'Register'}
        onPress={handleRegister}
        disabled={!name || !email || !password || loading}
      />

      <AppText style={styles.footerText}>
        Already have an account?{' '}
        <AppText
          style={styles.link}
          onPress={() => navigation.navigate('Login')}
        >
          Login
        </AppText>
      </AppText>
    </AppScreen>
  );
}

const getStyles = colors =>
  StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 20 },

    title: {
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 20,
    },

    input: {
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      padding: 12,
      borderRadius: 10,
      marginBottom: 10,
    },

    footerText: {
      textAlign: 'center',
      marginTop: 20,
    },

    link: {
      color: colors.primary,
      fontWeight: '600',
    },
  });
