import React, { useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import useAppTheme from '../theme/ThemeProvider';

import AppScreen from '../components/AppScreen';
import AppText from '../components/AppText';
import AppCard from '../components/AppCard';

export default function RequestMoneyScreen({ navigation }) {
  const colors = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  // Screen States
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Format amount input gracefully (removes extra dots, etc.)
  const handleAmountChange = text => {
    let cleanText = text.replace(/[^0-9.]/g, '');
    // Prevent multiple decimals
    const parts = cleanText.split('.');
    if (parts.length > 2) return;
    if (parts[1] && parts[1].length > 2) return; // Limit to 2 decimal places
    setAmount(cleanText);
    if (error) setError('');
  };

  const handleRequest = async () => {
    if (!recipient.trim()) {
      setError('Please enter a username, email, or phone number.');
      return;
    }
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount greater than $0.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Simulate API payload assembly
      const payload = {
        recipient: recipient.trim(),
        amount: parseFloat(amount),
        note: note.trim(),
      };

      // TODO: Replace with your actual API call: await requestPayment(userToken, payload);
      await new Promise(resolve => setTimeout(resolve, 1500));

      // On Success, head back or show success state
      navigation.goBack();
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = recipient.trim() && amount && parseFloat(amount) > 0;

  return (
    <AppScreen style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Back Button Row */}
          <View style={styles.headerRow}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <AppText style={styles.backIcon}>←</AppText>
            </TouchableOpacity>
            <AppText style={styles.headerTitle}>Request Money</AppText>
            <View style={{ width: 40 }} /> {/* Layout balancer */}
          </View>

          {/* Amount Display Block */}
          <View style={styles.amountSection}>
            <AppText style={styles.currencySymbol}>$</AppText>
            <TextInput
              style={styles.amountInput}
              placeholder="0.00"
              placeholderTextColor="rgba(255,255,255,0.4)"
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={handleAmountChange}
              autoFocus
            />
          </View>

          {/* Form Content */}
          <View style={styles.formContainer}>
            {error ? (
              <AppText style={styles.errorText}>⚠️ {error}</AppText>
            ) : null}

            {/* Recipient Input Card */}
            <AppText style={styles.inputLabel}>From Who?</AppText>
            <AppCard style={styles.inputCard}>
              <AppText style={styles.inputIcon}>👤</AppText>
              <TextInput
                style={[styles.textInput, { color: colors.text }]}
                placeholder="Username, email, or phone"
                placeholderTextColor={colors.subText}
                value={recipient}
                onChangeText={text => {
                  setRecipient(text);
                  if (error) setError('');
                }}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </AppCard>

            {/* Note Input Card */}
            <AppText style={styles.inputLabel}>Add a Note (Optional)</AppText>
            <AppCard style={styles.inputCard}>
              <AppText style={styles.inputIcon}>📝</AppText>
              <TextInput
                style={[styles.textInput, { color: colors.text }]}
                placeholder="What is this request for?"
                placeholderTextColor={colors.subText}
                value={note}
                onChangeText={setNote}
                multiline
                maxLength={100}
              />
            </AppCard>
          </View>
        </ScrollView>

        {/* Sticky Call to Action Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.submitButton,
              (!isFormValid || loading) && styles.disabledButton,
            ]}
            onPress={handleRequest}
            disabled={!isFormValid || loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <AppText style={styles.submitButtonText}>Request Payment</AppText>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

const createStyles = colors =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 20,
      paddingTop: 20,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 30,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.card,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    backIcon: {
      fontSize: 20,
      color: colors.text,
      fontWeight: 'bold',
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
    },
    amountSection: {
      backgroundColor: '#4F46E5', // Matching your brand color from the balance card
      borderRadius: 20,
      paddingVertical: 35,
      paddingHorizontal: 20,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      marginBottom: 25,
      elevation: 4,
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
    },
    currencySymbol: {
      fontSize: 32,
      fontWeight: 'bold',
      color: '#fff',
      marginRight: 4,
    },
    amountInput: {
      fontSize: 42,
      fontWeight: 'bold',
      color: '#fff',
      minWidth: 150,
      textAlign: 'center',
      padding: 0,
    },
    formContainer: {
      flex: 1,
    },
    inputLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.subText,
      marginBottom: 8,
      marginLeft: 4,
    },
    inputCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      paddingHorizontal: 16,
      paddingVertical: Platform.OS === 'ios' ? 14 : 4,
      marginBottom: 20,
    },
    inputIcon: {
      fontSize: 18,
      marginRight: 12,
    },
    textInput: {
      flex: 1,
      fontSize: 15,
      fontWeight: '500',
    },
    errorText: {
      color: '#d63031',
      fontSize: 13,
      fontWeight: '600',
      marginBottom: 15,
      textAlign: 'center',
    },
    footer: {
      paddingHorizontal: 20,
      paddingBottom: Platform.OS === 'ios' ? 30 : 20,
      paddingTop: 10,
      backgroundColor: colors.background,
    },
    submitButton: {
      backgroundColor: '#4F46E5',
      borderRadius: 14,
      height: 56,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 2,
    },
    disabledButton: {
      opacity: 0.5,
    },
    submitButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '700',
    },
  });
