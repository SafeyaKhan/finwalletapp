import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { CardField, useStripe } from '@stripe/stripe-react-native';
import { API } from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function AddCardScreen({ navigation }) {
  const { createPaymentMethod } = useStripe();
  const [cardDetails, setCardDetails] = useState(null);
  const [isDefault, setIsDefault] = useState(false);
  const [loading, setLoading] = useState(false);
  const { userToken } = useContext(AuthContext);

  const handleAddCard = async () => {
    try {
      if (!cardDetails?.complete) {
        Alert.alert('Error', 'Please enter complete card details');
        return;
      }

      setLoading(true);

      // FIX: Passing the empty paymentMethodData object instructs the
      // Stripe SDK to scrape data directly from the active <CardField />
      const { paymentMethod, error } = await createPaymentMethod({
        paymentMethodType: 'Card',
        paymentMethodData: {},
      });

      if (error) {
        console.error('Payment method creation error:', error);
        Alert.alert(
          'Error',
          `Failed to create payment method: ${error.message}`,
        );
        setLoading(false);
        return;
      }

      if (!paymentMethod || !paymentMethod.id) {
        Alert.alert(
          'Error',
          'Failed to create payment method - no ID returned',
        );
        setLoading(false);
        return;
      }

      // Send payment method token to backend
      const response = await API.post(
        '/payment/add-card',
        {
          paymentMethodId: paymentMethod.id,
          isDefault,
        },
        {
          headers: {
            Authorization: `Bearer ${userToken}`,
          },
        },
      );

      if (response.data?.success) {
        Alert.alert('Success', 'Card added successfully!', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      } else {
        Alert.alert('Error', response.data?.message || 'Failed to add card');
      }
    } catch (error) {
      console.error('Frontend Catch Error:', error);
      Alert.alert(
        'Error',
        error?.response?.data?.message || error.message || 'Failed to add card',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Add Payment Card</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Card Information</Text>
        <Text style={styles.cardSubtitle}>
          Your card details are secure and encrypted
        </Text>

        <View style={styles.cardFieldContainer}>
          <CardField
            postalCodeEnabled={true}
            placeholders={{
              number: '4242 4242 4242 4242',
              expiration: 'MM/YY',
              cvc: 'CVC',
              postalCode: '12345',
            }}
            cardStyle={{
              backgroundColor: '#FFFFFF',
              textColor: '#000000',
              placeholderColor: '#999999',
            }}
            style={{
              width: '100%',
              height: 50,
              marginVertical: 20,
            }}
            onCardChange={cardDetails => setCardDetails(cardDetails)}
          />
        </View>
      </View>

      <View style={styles.securityBox}>
        <Text style={styles.securityIcon}>🔒</Text>
        <View style={styles.securityContent}>
          <Text style={styles.securityTitle}>Your payment is secure</Text>
          <Text style={styles.securityText}>
            We never store your card details. Payments are processed securely
            through Stripe.
          </Text>
        </View>
      </View>

      <View style={styles.defaultContainer}>
        <Text style={styles.defaultLabel}>Set as default payment method</Text>
        <TouchableOpacity
          style={[styles.checkbox, isDefault && styles.checkboxActive]}
          onPress={() => setIsDefault(!isDefault)}
        >
          <Text style={styles.checkmark}>{isDefault ? '✓' : ''}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.button, !cardDetails?.complete && styles.buttonDisabled]}
        onPress={handleAddCard}
        disabled={!cardDetails?.complete || loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.buttonText}>Add Card</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.terms}>
        By adding a card, you agree to our Payment Terms. Your card information
        is encrypted and secure.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', padding: 20 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 10,
  },
  backButton: {
    fontSize: 16,
    color: '#4F46E5',
    fontWeight: '600',
    marginRight: 10,
  },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1a1a1a', flex: 1 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 5,
  },
  cardSubtitle: { fontSize: 12, color: '#999', marginBottom: 20 },
  cardFieldContainer: { marginVertical: 20 },
  securityBox: {
    flexDirection: 'row',
    backgroundColor: '#f0f4ff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#d0deff',
    alignItems: 'flex-start',
  },
  securityIcon: { fontSize: 24, marginRight: 12, marginTop: 2 },
  securityContent: { flex: 1 },
  securityTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4F46E5',
    marginBottom: 4,
  },
  securityText: { fontSize: 12, color: '#666', lineHeight: 18 },
  defaultContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  defaultLabel: { fontSize: 14, fontWeight: '600', color: '#1a1a1a', flex: 1 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: { backgroundColor: '#4F46E5', borderColor: '#4F46E5' },
  checkmark: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  button: {
    backgroundColor: '#4F46E5',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  terms: { fontSize: 11, color: '#999', textAlign: 'center', lineHeight: 16 },
});
