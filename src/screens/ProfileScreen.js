import React, { useEffect, useState, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import { AuthContext } from '../context/AuthContext';
import { getProfile } from '../api/user';
import useAppTheme from '../theme/ThemeProvider';

import AppText from '../components/AppText';
import AppCard from '../components/AppCard';

export default function ProfileScreen({ navigation }) {
  const colors = useAppTheme();
  const { logout, userToken } = useContext(AuthContext);

  const [profile, setProfile] = useState({ name: '', email: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userToken) {
        setError('No token available');
        setLoading(false);
        return;
      }

      try {
        const res = await getProfile(userToken);

        setProfile({
          name: res?.name || '',
          email: res?.email || '',
          _id: res?._id,
        });

        setError('');
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userToken]);

  const handleLogout = async () => {
    await logout();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <AppText
          style={{ color: colors.error, fontSize: 16, marginBottom: 12 }}
        >
          {error}
        </AppText>

        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: colors.error }]}
          onPress={handleLogout}
        >
          <AppText style={styles.logoutButtonText}>Logout</AppText>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <AppText style={styles.avatarText}>
            {profile.name?.charAt(0)?.toUpperCase() || 'U'}
          </AppText>
        </View>

        <AppText style={[styles.name, { color: colors.text }]}>
          {profile.name}
        </AppText>

        <AppText style={[styles.email, { color: colors.subText }]}>
          {profile.email}
        </AppText>
      </View>

      {/* Balance Card */}
      <AppCard style={[styles.card, { backgroundColor: colors.primary }]}>
        <AppText style={styles.cardLabel}>Available Balance</AppText>
        <AppText style={styles.balance}>$5,420.50</AppText>
      </AppCard>

      {/* Info Section */}
      <View
        style={[
          styles.infoSection,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <AppText style={[styles.sectionTitle, { color: colors.text }]}>
          Account Information
        </AppText>

        <View style={styles.infoRow}>
          <AppText style={{ color: colors.subText }}>Email:</AppText>
          <AppText style={{ color: colors.text }}>{profile.email}</AppText>
        </View>

        <View style={styles.infoRow}>
          <AppText style={{ color: colors.subText }}>Account Type:</AppText>
          <AppText style={{ color: colors.text }}>Premium</AppText>
        </View>

        <View style={styles.infoRow}>
          <AppText style={{ color: colors.subText }}>Member Since:</AppText>
          <AppText style={{ color: colors.text }}>June 2024</AppText>
        </View>
      </View>

      {/* Logout */}
      <TouchableOpacity
        style={[styles.logoutButton, { backgroundColor: colors.error }]}
        onPress={handleLogout}
      >
        <AppText style={styles.logoutButtonText}>Logout</AppText>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 60,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  header: {
    alignItems: 'center',
    marginBottom: 30,
  },

  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  avatarText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },

  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  email: {
    fontSize: 14,
  },

  card: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 25,
  },

  cardLabel: {
    color: '#fff',
    fontSize: 14,
    opacity: 0.8,
  },

  balance: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 10,
  },

  infoSection: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 25,
    borderWidth: 1,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },

  logoutButton: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },

  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
