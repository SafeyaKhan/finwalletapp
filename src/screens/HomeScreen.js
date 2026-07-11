import React, { useMemo, useContext, useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';
import useAppTheme from '../theme/ThemeProvider';

import AppScreen from '../components/AppScreen';
import AppText from '../components/AppText';
import AppCard from '../components/AppCard';
import { getProfile } from '../api/user';
export default function HomeScreen({ navigation }) {
  const colors = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { userToken } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userToken) return;

      try {
        const res = await getProfile(userToken);
        setProfile(res);
      } catch (error) {
        console.log(error);
      }
    };

    fetchProfile();
  }, [userToken]);

  const recentTransactions = [
    { id: '1', title: 'Netflix', amount: '-$15', icon: '🎬', date: 'Today' },
    {
      id: '2',
      title: 'Salary Deposit',
      amount: '+$3000',
      icon: '💰',
      date: 'Today',
    },
    {
      id: '3',
      title: 'Grocery Store',
      amount: '-$85',
      icon: '🛒',
      date: 'Yesterday',
    },
  ];

  const stats = [
    { label: 'Income', value: '$3,500', icon: '📈', color: '#00b894' },
    { label: 'Expenses', value: '$1,240', icon: '📉', color: '#d63031' },
    { label: 'Savings', value: '$2,260', icon: '🏦', color: '#4F46E5' },
  ];

  const formattedDate = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <AppScreen style={styles.container}>
      <StatusBar
        barStyle={
          colors.background === '#121212' ? 'light-content' : 'dark-content'
        }
        backgroundColor={colors.background}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <AppText style={styles.avatarText}>
                {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
              </AppText>
            </View>

            <View>
              <AppText style={styles.greeting}>
                Hello, {profile?.name || 'User'}!
              </AppText>

              <AppText style={styles.date}>Today, {formattedDate}</AppText>
            </View>
          </View>

          <TouchableOpacity style={styles.notification}>
            <AppText style={styles.bell}>🔔</AppText>

            <View style={styles.badge}>
              <AppText style={styles.badgeText}>2</AppText>
            </View>
          </TouchableOpacity>
        </View>
        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceHeader}>
            <AppText style={styles.balanceLabel}>Available Balance</AppText>
            <AppText style={styles.eyeIcon}>👁️</AppText>
          </View>

          <AppText style={styles.balanceAmount}>$12,450.50</AppText>

          <View style={styles.cardDetails}>
            <View>
              <AppText style={styles.cardDetailLabel}>Card Number</AppText>
              <AppText style={styles.cardDetailValue}>
                •••• •••• •••• 4829
              </AppText>
            </View>

            <View style={styles.cardExpiry}>
              <AppText style={styles.cardDetailLabel}>Expires</AppText>
              <AppText style={styles.cardDetailValue}>12/26</AppText>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('SendMoney')}
          >
            <AppText style={styles.actionIcon}>📤</AppText>
            <AppText style={styles.actionLabel}>Send</AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('RequestMoney')}
          >
            <AppText style={styles.actionIcon}>📥</AppText>
            <AppText style={styles.actionLabel}>Request</AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Cards')}
          >
            <AppText style={styles.actionIcon}>💳</AppText>
            <AppText style={styles.actionLabel}>Cards</AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Settings')}
          >
            <AppText style={styles.actionIcon}>⚙️</AppText>
            <AppText style={styles.actionLabel}>Settings</AppText>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <AppText style={styles.sectionTitle}>This Month</AppText>

          <View style={styles.statsGrid}>
            {stats.map((stat, index) => (
              <AppCard key={index} style={styles.statCard}>
                <View
                  style={[
                    styles.statIconContainer,
                    { backgroundColor: stat.color + '20' },
                  ]}
                >
                  <AppText style={styles.statIcon}>{stat.icon}</AppText>
                </View>

                <AppText style={styles.statLabel}>{stat.label}</AppText>
                <AppText style={styles.statValue}>{stat.value}</AppText>
              </AppCard>
            ))}
          </View>
        </View>

        {/* Transactions */}
        <View style={styles.transactionsContainer}>
          <View style={styles.transactionHeader}>
            <AppText style={styles.sectionTitle}>Recent Transactions</AppText>

            <TouchableOpacity
              onPress={() => navigation.navigate('Transactions')}
            >
              <AppText style={styles.viewAll}>View All</AppText>
            </TouchableOpacity>
          </View>

          {recentTransactions.map(transaction => (
            <AppCard key={transaction.id} style={styles.transactionItem}>
              <View style={styles.transactionLeft}>
                <View style={styles.transactionIconBox}>
                  <AppText style={styles.transactionIcon}>
                    {transaction.icon}
                  </AppText>
                </View>

                <View>
                  <AppText style={styles.transactionTitle}>
                    {transaction.title}
                  </AppText>
                  <AppText style={styles.transactionDate}>
                    {transaction.date}
                  </AppText>
                </View>
              </View>

              <AppText
                style={[
                  styles.transactionAmount,
                  transaction.amount.startsWith('+')
                    ? styles.positive
                    : styles.negative,
                ]}
              >
                {transaction.amount}
              </AppText>
            </AppCard>
          ))}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </AppScreen>
  );
}

const createStyles = colors =>
  StyleSheet.create({
    container: {
      flex: 1,
      marginTop: 30,
      backgroundColor: colors.background,
    },

    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 15,
    },

    greeting: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 5,
    },

    date: {
      fontSize: 12,
      color: colors.subText,
    },

    notification: {
      width: 45,
      height: 45,
      borderRadius: 22.5,
      backgroundColor: colors.card,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
      borderWidth: 1,
      borderColor: colors.border,
    },

    notificationBadge: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: 12,
    },

    balanceCard: {
      marginHorizontal: 20,
      marginBottom: 20,
      backgroundColor: '#4F46E5',
      borderRadius: 20,
      padding: 25,
      elevation: 8,
    },

    balanceHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 10,
    },

    balanceLabel: {
      color: '#fff',
      fontSize: 14,
      opacity: 0.8,
    },

    eyeIcon: {
      fontSize: 18,
    },

    balanceAmount: {
      color: '#fff',
      fontSize: 36,
      fontWeight: 'bold',
      marginBottom: 20,
    },

    cardDetails: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingTop: 15,
      borderTopWidth: 1,
      borderTopColor: 'rgba(255,255,255,0.2)',
    },

    cardDetailLabel: {
      color: '#fff',
      fontSize: 11,
      opacity: 0.7,
      marginBottom: 5,
    },

    cardDetailValue: {
      color: '#fff',
      fontSize: 13,
      fontWeight: '600',
    },

    cardExpiry: {
      alignItems: 'flex-end',
    },

    actionsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingHorizontal: 20,
      marginBottom: 25,
    },

    actionButton: {
      alignItems: 'center',
      width: '23%',
    },

    actionIcon: {
      fontSize: 32,
      marginBottom: 8,
    },

    actionLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.text,
    },

    statsContainer: {
      paddingHorizontal: 20,
      marginBottom: 25,
    },

    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 12,
    },

    statsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },

    statCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 12,
      marginHorizontal: 4,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },

    statIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 8,
    },

    statIcon: {
      fontSize: 18,
    },

    statLabel: {
      fontSize: 11,
      color: colors.subText,
      marginBottom: 4,
    },

    statValue: {
      fontSize: 13,
      fontWeight: 'bold',
      color: colors.text,
    },

    transactionsContainer: {
      paddingHorizontal: 20,
    },

    transactionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },

    viewAll: {
      fontSize: 12,
      color: '#4F46E5',
      fontWeight: '600',
    },

    transactionItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      padding: 12,
      marginBottom: 8,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },

    transactionLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },

    transactionIconBox: {
      width: 40,
      height: 40,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },

    transactionIcon: {
      fontSize: 18,
    },

    transactionTitle: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.text,
    },

    transactionDate: {
      fontSize: 11,
      color: colors.subText,
    },

    transactionAmount: {
      fontSize: 13,
      fontWeight: 'bold',
    },

    positive: {
      color: '#00b894',
    },

    negative: {
      color: '#d63031',
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
    },

    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },

    avatarText: {
      color: '#fff',
      fontSize: 20,
      fontWeight: 'bold',
    },

    bell: {
      fontSize: 26,
    },

    badge: {
      position: 'absolute',
      top: -5,
      right: -5,
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: '#ff4757',
      justifyContent: 'center',
      alignItems: 'center',
    },

    badgeText: {
      color: '#fff',
      fontSize: 10,
      fontWeight: 'bold',
    },
  });
