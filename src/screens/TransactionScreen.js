import React, { useMemo, useState } from 'react';
import { View, StyleSheet, TextInput, SectionList } from 'react-native';
import useAppTheme from '../theme/ThemeProvider';
import AppText from '../components/AppText';
import AppCard from '../components/AppCard';

const data = [
  {
    id: '1',
    title: 'Amazon',
    amount: '-$40',
    type: 'expense',
    date: 'Today',
    time: '2:45 PM',
    icon: '🛒',
  },
  {
    id: '2',
    title: 'Salary',
    amount: '+$3000',
    type: 'income',
    date: 'Today',
    time: '9:00 AM',
    icon: '💰',
  },
  {
    id: '3',
    title: 'Netflix',
    amount: '-$15',
    type: 'expense',
    date: 'Yesterday',
    time: '10:30 PM',
    icon: '🎬',
  },
  {
    id: '4',
    title: 'Transfer to Ali',
    amount: '-$100',
    type: 'transfer',
    date: 'Yesterday',
    time: '3:15 PM',
    icon: '📤',
  },
  {
    id: '5',
    title: 'Freelance Work',
    amount: '+$150',
    type: 'income',
    date: 'Dec 28',
    time: '11:00 AM',
    icon: '💼',
  },
  {
    id: '6',
    title: 'Gym Membership',
    amount: '-$50',
    type: 'expense',
    date: 'Dec 28',
    time: '8:00 AM',
    icon: '🏋️',
  },
];

export default function TransactionsScreen() {
  const colors = useAppTheme();
  const [searchText, setSearchText] = useState('');
  const [filterType, setFilterType] = useState('all');

  const filteredData = useMemo(() => {
    const filtered = data.filter(item => {
      const matchesSearch = item.title
        .toLowerCase()
        .includes(searchText.toLowerCase());
      const matchesType = filterType === 'all' || item.type === filterType;
      return matchesSearch && matchesType;
    });

    const grouped = [
      { title: 'Today', data: filtered.filter(i => i.date === 'Today') },
      {
        title: 'Yesterday',
        data: filtered.filter(i => i.date === 'Yesterday'),
      },
      {
        title: 'Earlier',
        data: filtered.filter(
          i => i.date !== 'Today' && i.date !== 'Yesterday',
        ),
      },
    ];

    return grouped.filter(section => section.data.length > 0);
  }, [searchText, filterType]);

  const renderTransaction = ({ item }) => (
    <AppCard
      style={[
        styles.transactionCard,
        { backgroundColor: colors.cardBackground },
      ]}
    >
      <View style={styles.leftContent}>
        <View
          style={[styles.iconContainer, { backgroundColor: colors.iconBg }]}
        >
          <AppText style={styles.icon}>{item.icon}</AppText>
        </View>

        <View style={styles.transactionInfo}>
          <AppText style={[styles.transactionTitle, { color: colors.text }]}>
            {item.title}
          </AppText>
          <AppText
            style={[styles.transactionTime, { color: colors.placeholder }]}
          >
            {item.time}
          </AppText>
        </View>
      </View>

      <AppText
        style={[
          styles.amount,
          item.type === 'income' ? styles.income : styles.expense,
        ]}
      >
        {item.amount}
      </AppText>
    </AppCard>
  );

  const filters = ['all', 'income', 'expense', 'transfer'];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <AppText style={[styles.title, { color: colors.text }]}>
          Transactions
        </AppText>
      </View>

      {/* Search */}
      <TextInput
        style={[
          styles.searchInput,
          {
            backgroundColor: colors.cardBackground,
            color: colors.text,
            borderColor: colors.border,
          },
        ]}
        placeholder="Search transactions..."
        placeholderTextColor={colors.placeholder}
        value={searchText}
        onChangeText={setSearchText}
      />

      {/* Filters */}
      <View style={styles.filterContainer}>
        {filters.map(type => {
          const active = filterType === type;

          return (
            <AppText
              key={type}
              onPress={() => setFilterType(type)}
              style={[
                styles.filterButton,
                {
                  backgroundColor: active
                    ? colors.primary
                    : colors.cardBackground,
                  borderColor: colors.border,
                  color: active ? '#fff' : colors.text,
                },
              ]}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </AppText>
          );
        })}
      </View>

      {/* List */}
      {filteredData.length > 0 ? (
        <SectionList
          sections={filteredData}
          keyExtractor={item => item.id}
          renderItem={renderTransaction}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <AppText
                style={[styles.sectionTitle, { color: colors.placeholder }]}
              >
                {section.title}
              </AppText>
            </View>
          )}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <AppText style={{ color: colors.placeholder }}>
            No transactions found
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 60,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  searchInput: {
    marginHorizontal: 20,
    marginBottom: 15,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 14,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 15,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    fontSize: 12,
    overflow: 'hidden',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionHeader: {
    marginTop: 15,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    marginBottom: 8,
    borderRadius: 10,
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: { fontSize: 18 },
  transactionInfo: { flex: 1 },
  transactionTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  transactionTime: {
    fontSize: 12,
  },
  amount: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  income: { color: '#00b894' },
  expense: { color: '#d63031' },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
