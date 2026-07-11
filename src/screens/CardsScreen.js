import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';

import AppText from '../components/AppText';
import AppCard from '../components/AppCard';

export default function CardsScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <AppText style={styles.title}>My Cards</AppText>

      {/* Virtual Card */}
      <View style={styles.card}>
        <AppText style={styles.brand}>FINWALLET</AppText>

        <AppText style={styles.number}>•••• •••• •••• 4829</AppText>

        <View style={styles.bottom}>
          <AppText>Safeya Siddiqui</AppText>

          <AppText>12/26</AppText>
        </View>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('AddCard')}
      >
        <AppText style={styles.buttonText}>+ Add New Card</AppText>
      </TouchableOpacity>

      <AppCard style={styles.settings}>
        <AppText>🔒 Freeze Card</AppText>

        <AppText>🔑 Change PIN</AppText>

        <AppText>⚙️ Card Settings</AppText>
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 25,
  },

  card: {
    backgroundColor: '#4F46E5',
    borderRadius: 20,
    padding: 25,
    height: 200,
    justifyContent: 'space-between',
    marginBottom: 25,
  },

  brand: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },

  number: {
    color: '#fff',
    fontSize: 22,
    letterSpacing: 3,
  },

  bottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  button: {
    backgroundColor: '#4F46E5',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },

  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  settings: {
    marginTop: 20,
    padding: 20,
    gap: 20,
  },
});
