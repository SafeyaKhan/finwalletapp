import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function TransactionItem({ title, amount }) {
  return (
    <View style={styles.item}>
      <Text>{title}</Text>
      <Text style={{ color: amount.startsWith('-') ? 'red' : 'green' }}>
        {amount}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
});
