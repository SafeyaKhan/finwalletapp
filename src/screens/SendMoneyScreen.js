import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import useAppTheme from '../theme/ThemeProvider';

export default function SendMoneyScreen() {
  const colors = useAppTheme();

  const [selectedUser, setSelectedUser] = useState(null);
  const [amount, setAmount] = useState('');
  const [searchText, setSearchText] = useState('');
  const [note, setNote] = useState('');
  const [transactionHistory, setTransactionHistory] = useState([]);

  const contacts = [
    { id: '1', name: 'Ali', avatar: '👨', phone: '+971501234567' },
    { id: '2', name: 'Sara', avatar: '👩', phone: '+971509876543' },
    { id: '3', name: 'John', avatar: '👨‍🦱', phone: '+971502468135' },
    { id: '4', name: 'Emma', avatar: '👱‍♀️', phone: '+971503691357' },
    { id: '5', name: 'Mike', avatar: '👨‍💼', phone: '+971504825936' },
  ];

  const filteredContacts = useMemo(() => {
    return contacts.filter(contact =>
      contact.name.toLowerCase().includes(searchText.toLowerCase()),
    );
  }, [searchText]);

  const handleSendMoney = () => {
    if (!selectedUser || !amount) {
      Alert.alert('Error', 'Please select a recipient and enter an amount');
      return;
    }

    const numericAmount = parseFloat(amount);

    if (isNaN(numericAmount) || numericAmount <= 0) {
      Alert.alert('Error', 'Enter a valid amount greater than 0');
      return;
    }

    const transaction = {
      id: Date.now().toString(),
      to: selectedUser.name,
      amount: numericAmount.toFixed(2),
      timestamp: new Date().toLocaleString(),
      note: note || 'No note',
      status: 'Completed',
    };

    setTransactionHistory(prev => [transaction, ...prev]);

    Alert.alert(
      'Success',
      `Sent $${numericAmount.toFixed(2)} to ${selectedUser.name}`,
    );

    setAmount('');
    setSelectedUser(null);
    setNote('');
    setSearchText('');
  };

  const styles = getStyles(colors);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Send Money</Text>

      {/* Search */}
      <TextInput
        style={styles.searchInput}
        placeholder="Search contacts..."
        value={searchText}
        onChangeText={setSearchText}
        placeholderTextColor={colors.placeholder}
      />

      {/* Contacts */}
      <View style={styles.contactsSection}>
        <Text style={styles.sectionLabel}>Select Recipient</Text>

        <FlatList
          data={filteredContacts}
          horizontal
          keyExtractor={item => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.contactsList}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setSelectedUser(item)}
              style={[
                styles.contactCard,
                selectedUser?.id === item.id && styles.contactCardSelected,
              ]}
            >
              <View style={styles.contactAvatar}>
                <Text style={styles.avatarEmoji}>{item.avatar}</Text>
              </View>

              <Text style={styles.contactName}>{item.name}</Text>

              <Text style={styles.checkmark}>
                {selectedUser?.id === item.id ? '✓' : ''}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Selected user */}
      {selectedUser && (
        <View style={styles.selectedRecipient}>
          <View style={styles.recipientAvatar}>
            <Text style={styles.largeAvatarEmoji}>{selectedUser.avatar}</Text>
          </View>

          <View>
            <Text style={styles.recipientName}>{selectedUser.name}</Text>
            <Text style={styles.recipientPhone}>{selectedUser.phone}</Text>
          </View>
        </View>
      )}

      {/* Amount */}
      <View style={styles.amountSection}>
        <Text style={styles.sectionLabel}>Amount</Text>

        <View style={styles.amountInputContainer}>
          <Text style={styles.currencySymbol}>$</Text>

          <TextInput
            placeholder="0.00"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            style={styles.amountInput}
            placeholderTextColor={colors.placeholder}
          />
        </View>
      </View>

      {/* Note */}
      <View style={styles.noteSection}>
        <Text style={styles.sectionLabel}>Note (Optional)</Text>

        <TextInput
          placeholder="Add a note"
          value={note}
          onChangeText={setNote}
          style={styles.noteInput}
          placeholderTextColor={colors.placeholder}
        />
      </View>

      <PrimaryButton title="Send Money" onPress={handleSendMoney} />

      {/* History */}
      {transactionHistory.length > 0 && (
        <View style={styles.historySection}>
          <Text style={styles.sectionLabel}>Recent Transactions</Text>

          {transactionHistory.slice(0, 3).map(item => (
            <View key={item.id} style={styles.historyItem}>
              <View>
                <Text style={styles.historyName}>{item.to}</Text>
                <Text style={styles.historyNote}>{item.note}</Text>
                <Text style={styles.historyTime}>{item.timestamp}</Text>
              </View>

              <Text style={styles.historyAmount}>-${item.amount}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const getStyles = colors =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 20,
      marginTop: 60,
    },

    title: {
      fontSize: 28,
      fontWeight: 'bold',
      marginBottom: 20,
      color: colors.text,
    },

    searchInput: {
      paddingHorizontal: 15,
      paddingVertical: 10,
      backgroundColor: colors.card,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 20,
      color: colors.text,
    },

    contactsSection: {
      marginBottom: 25,
    },

    sectionLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.subText,
      marginBottom: 12,
      textTransform: 'uppercase',
    },

    contactsList: {
      gap: 10,
    },

    contactCard: {
      width: 90,
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 12,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },

    contactCardSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.card,
    },

    contactAvatar: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 8,
    },

    avatarEmoji: {
      fontSize: 24,
    },

    contactName: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.text,
      textAlign: 'center',
    },

    checkmark: {
      color: colors.primary,
      fontSize: 16,
      marginTop: 4,
    },

    selectedRecipient: {
      flexDirection: 'row',
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 15,
      marginBottom: 25,
      borderWidth: 1,
      borderColor: colors.primary,
      alignItems: 'center',
    },

    recipientAvatar: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 15,
    },

    largeAvatarEmoji: {
      fontSize: 28,
    },

    recipientName: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 2,
    },

    recipientPhone: {
      fontSize: 12,
      color: colors.subText,
    },

    amountSection: {
      marginBottom: 20,
    },

    amountInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 15,
    },

    currencySymbol: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.primary,
      marginRight: 5,
    },

    amountInput: {
      flex: 1,
      paddingVertical: 12,
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
    },

    noteSection: {
      marginBottom: 25,
    },

    noteInput: {
      paddingHorizontal: 15,
      paddingVertical: 12,
      backgroundColor: colors.card,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      color: colors.text,
    },

    historySection: {
      marginTop: 30,
      marginBottom: 20,
    },

    historyItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      backgroundColor: colors.card,
      padding: 12,
      marginBottom: 8,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },

    historyName: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
    },

    historyNote: {
      fontSize: 12,
      color: colors.subText,
      marginBottom: 4,
    },

    historyTime: {
      fontSize: 11,
      color: colors.subText,
    },

    historyAmount: {
      fontSize: 14,
      fontWeight: 'bold',
      color: '#d63031',
    },
  });
