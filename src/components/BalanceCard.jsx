import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function BalanceCard({ balance }) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Total Balance</Text>
      <Text style={styles.amount}>${balance}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#4F46E5',
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
  },
  label: { color: '#fff' },
  amount: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
});
