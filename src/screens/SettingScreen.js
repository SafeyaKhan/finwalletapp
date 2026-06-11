import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';

import useThemeStore from '../store/themeStore';
import useAppTheme from '../theme/ThemeProvider';

const SettingsScreen = () => {
  const theme = useThemeStore(state => state.theme);
  const toggleTheme = useThemeStore(state => state.toggleTheme);

  const colors = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Theme Settings</Text>

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <Text style={{ color: colors.text }}>Dark Mode</Text>

        <Switch value={theme === 'dark'} onValueChange={toggleTheme} />
      </View>
    </View>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
  },

  card: {
    padding: 16,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
