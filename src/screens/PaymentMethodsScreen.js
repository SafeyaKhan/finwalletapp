import React, { useEffect, useState, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { API } from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function PaymentMethodsScreen({ navigation }) {
  const { userToken } = useContext(AuthContext);

  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  const fetchPaymentMethods = async () => {
    try {
      setLoading(true);

      const response = await API.get('/payment/methods', {
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
      });

      setPaymentMethods(response.data?.paymentMethods || []);
    } catch (error) {
      console.log('Payment Methods Error:', error?.response?.data || error);

      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to load payment methods',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchPaymentMethods();
  };

  const handleDeleteCard = (cardId, cardLast4) => {
    Alert.alert(
      'Delete Card',
      `Are you sure you want to delete card ending in ${cardLast4}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await API.delete(`/payment/methods/${cardId}`, {
                headers: {
                  Authorization: `Bearer ${userToken}`,
                },
              });

              Alert.alert('Success', 'Card deleted successfully');
              fetchPaymentMethods();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete card');
            }
          },
        },
      ],
    );
  };

  const handleSetDefault = async cardId => {
    try {
      await API.post(
        '/payment/methods/default',
        {
          paymentMethodId: cardId,
        },
        {
          headers: {
            Authorization: `Bearer ${userToken}`,
          },
        },
      );

      Alert.alert('Success', 'Default payment method updated');
      fetchPaymentMethods();
    } catch (error) {
      Alert.alert('Error', 'Failed to set default payment method');
    }
  };

  const renderPaymentMethod = ({ item }) => {
    const cardId = item.id || item._id;

    return (
      <View style={styles.paymentCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardInfo}>
            <Text style={styles.cardType}>
              {item.type === 'card' ? '💳' : '🏦'} {item.brand || 'Card'}
            </Text>

            {item.isDefault && (
              <View style={styles.defaultBadge}>
                <Text style={styles.badgeText}>Default</Text>
              </View>
            )}
          </View>

          <Text style={styles.cardLast4}>•••• {item.last4 || '0000'}</Text>
        </View>

        {item.cardHolder && (
          <Text style={styles.cardHolder}>{item.cardHolder}</Text>
        )}

        <View style={styles.cardFooter}>
          {item.expiry && (
            <Text style={styles.expiry}>Expires {item.expiry}</Text>
          )}

          {item.accountType && (
            <Text style={styles.expiry}>{item.accountType}</Text>
          )}
        </View>

        <View style={styles.cardActions}>
          {!item.isDefault && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleSetDefault(cardId)}
            >
              <Text style={styles.actionText}>Set as Default</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDeleteCard(cardId, item.last4)}
          >
            <Text style={styles.deleteText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Payment Methods</Text>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddCard')}
        >
          <Text style={styles.addButtonText}>+ Add Card</Text>
        </TouchableOpacity>
      </View>

      {paymentMethods.length > 0 ? (
        <FlatList
          data={paymentMethods}
          renderItem={renderPaymentMethod}
          keyExtractor={(item, index) => String(item.id || item._id || index)}
          scrollEnabled={false}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>💳</Text>

          <Text style={styles.emptyTitle}>No payment methods</Text>

          <Text style={styles.emptyText}>
            Add a credit or debit card to get started
          </Text>

          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => navigation.navigate('AddCard')}
          >
            <Text style={styles.emptyButtonText}>Add Your First Card</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.securityNotice}>
        <Text style={styles.noticeIcon}>🔒</Text>

        <View style={{ flex: 1 }}>
          <Text style={styles.noticeTitle}>Your data is secure</Text>

          <Text style={styles.noticeText}>
            Card details are encrypted and never stored on our servers.
          </Text>
        </View>
      </View>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  addButton: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 20,
  },
  paymentCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardInfo: {
    flex: 1,
  },
  cardType: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4F46E5',
  },
  defaultBadge: {
    marginTop: 6,
    backgroundColor: '#4F46E5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
  },
  cardLast4: {
    fontSize: 16,
    fontWeight: '600',
  },
  cardHolder: {
    marginTop: 10,
    color: '#666',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 12,
  },
  expiry: {
    color: '#888',
    fontSize: 12,
  },
  cardActions: {
    flexDirection: 'row',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4F46E5',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  actionText: {
    color: '#4F46E5',
    fontWeight: '600',
  },
  deleteButton: {
    borderColor: '#ff4757',
  },
  deleteText: {
    color: '#ff4757',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 50,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 15,
  },
  emptyText: {
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  emptyButton: {
    marginTop: 20,
    backgroundColor: '#4F46E5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  securityNotice: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f0f4ff',
    borderRadius: 12,
  },
  noticeIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  noticeTitle: {
    fontWeight: '600',
    color: '#4F46E5',
  },
  noticeText: {
    color: '#666',
    marginTop: 4,
    fontSize: 12,
  },
});
