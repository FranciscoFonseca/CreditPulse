import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
// import Animated, {
//   useSharedValue,
//   useAnimatedStyle,
//   withSpring,
//   withTiming,
// } from 'react-native-reanimated';
// import Icon from 'react-native-vector-icons/Ionicons';

import { useStore } from '../store/useStore';
import { CreditHistory } from '../store/useStore';

const HistoryScreen: React.FC = () => {
  const navigation = useNavigation();
  const { cards, transactions } = useStore();

  const [refreshing, setRefreshing] = useState(false);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'payment' | 'purchase' | 'fee' | 'interest'>('all');

  // Animation values (temporarily disabled)
  // const filterAnimation = useSharedValue(0);
  // const cardAnimation = useSharedValue(0);

  // Local data only; no remote loading

  // useEffect(() => {
  //   filterAnimation.value = withSpring(1, { duration: 500 });
  // }, [selectedFilter]);

  const loadData = async () => {};

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Math.abs(amount));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'payment': return 'arrow-down-circle';
      case 'purchase': return 'card';
      case 'fee': return 'alert-circle';
      case 'interest': return 'trending-up';
      default: return 'help-circle';
    }
  };

  const getTransactionColor = (type: string, amount: number) => {
    if (type === 'payment' || amount < 0) {
      return '#4CAF50'; // Green for payments/credits
    }
    return '#F44336'; // Red for charges
  };

  const getTransactionTypeLabel = (type: string) => {
    switch (type) {
      case 'payment': return 'Payment';
      case 'purchase': return 'Purchase';
      case 'fee': return 'Fee';
      case 'interest': return 'Interest';
      default: return 'Transaction';
    }
  };

  const getCardName = (cardId: string) => {
    const card = cards.find((c) => c.id === cardId);
    return card ? card.type : 'Unknown Card';
  };

  const filteredHistory = useMemo(() => transactions.filter((transaction) => {
    const cardFilter = selectedCard ? transaction.cardId === selectedCard : true;
    const typeFilter = selectedFilter === 'all' ? true : transaction.type === selectedFilter;
    return cardFilter && typeFilter;
  }), [transactions, selectedCard, selectedFilter]);

  const groupedHistory = filteredHistory.reduce((groups, transaction) => {
    const date = new Date(transaction.date).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(transaction);
    return groups;
  }, {} as Record<string, CreditHistory[]>);

  const sortedDates = Object.keys(groupedHistory).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );

  // const filterAnimatedStyle = useAnimatedStyle(() => {
  //   return {
  //     opacity: filterAnimation.value,
  //     transform: [
  //       {
  //         scale: withSpring(filterAnimation.value, {
  //           damping: 15,
  //           stiffness: 150,
  //         }),
  //       },
  //     ],
  //   };
  // });

  // const cardAnimatedStyle = useAnimatedStyle(() => {
  //   return {
  //     transform: [
  //       {
  //         translateX: withSpring(cardAnimation.value, {
  //           damping: 15,
  //           stiffness: 150,
  //         }),
  //       },
  //     ],
  //   };
  // });

  // no remote error/loading states

  return (
    <View style={styles.container}>
      {/* Filters */}
      <View style={styles.filtersContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScrollView}
        >
          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedCard === null && styles.filterButtonActive
            ]}
            onPress={() => setSelectedCard(null)}
          >
            <Text style={[
              styles.filterButtonText,
              selectedCard === null && styles.filterButtonTextActive
            ]}>
              All Cards
            </Text>
          </TouchableOpacity>
          
          {cards.map((card) => (
            <TouchableOpacity
              key={card.id}
              style={[
                styles.filterButton,
                selectedCard === card.id && styles.filterButtonActive
              ]}
              onPress={() => setSelectedCard(card.id)}
            >
              <Text style={[
                styles.filterButtonText,
                selectedCard === card.id && styles.filterButtonTextActive
              ]}>
                {card.type}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.typeFiltersScrollView}
        >
          {(['all', 'payment', 'purchase', 'fee', 'interest'] as const).map((type) => (
            <View key={type}>
                  <TouchableOpacity
                style={[
                  styles.typeFilterButton,
                  selectedFilter === type && styles.typeFilterButtonActive
                ]}
                onPress={() => setSelectedFilter(type)}
              >
                <Text>{type === 'payment' ? '⬇️' : type === 'purchase' ? '💳' : type === 'fee' ? '⚠️' : type === 'interest' ? '📈' : '🧾'}</Text>
                <Text style={[
                  styles.typeFilterButtonText,
                  selectedFilter === type && styles.typeFilterButtonTextActive
                ]}>
                  {type === 'all' ? 'All' : getTransactionTypeLabel(type)}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {sortedDates.length > 0 ? (
          sortedDates.map((date) => (
            <View key={date} style={styles.dateSection}>
              <Text style={styles.dateHeader}>
                {new Date(date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </Text>
              
              {groupedHistory[date].map((transaction) => (
                <View
                  key={transaction.id}
                  style={styles.transactionCard}
                >
                  <View style={styles.transactionHeader}>
                    <View style={styles.transactionIconContainer}>
                      <Text style={{ fontSize: 18 }}>
                        {transaction.type === 'payment' ? '⬇️' : transaction.type === 'purchase' ? '💳' : transaction.type === 'fee' ? '⚠️' : '📈'}
                      </Text>
                    </View>
                    
                    <View style={styles.transactionInfo}>
                      <Text style={styles.transactionDescription}>
                        {transaction.description}
                      </Text>
                      <Text style={styles.transactionCardName}>
                        {getCardName(transaction.cardId)}
                      </Text>
                      <Text style={styles.transactionTime}>
                        {formatTime(transaction.date)}
                      </Text>
                    </View>
                    
                    <View style={styles.transactionAmountContainer}>
                      <Text style={[
                        styles.transactionAmount,
                        {
                          color: getTransactionColor(transaction.type, transaction.amount)
                        }
                      ]}>
                        {transaction.amount < 0 ? '+' : '-'}{formatCurrency(transaction.amount)}
                      </Text>
                      <Text style={styles.transactionBalance}>
                        Balance: {formatCurrency(transaction.balance)}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.transactionFooter}>
                    <View style={[
                      styles.transactionTypeBadge,
                      {
                        backgroundColor: getTransactionColor(transaction.type, transaction.amount) + '20'
                      }
                    ]}>
                      <Text style={[
                        styles.transactionTypeText,
                        {
                          color: getTransactionColor(transaction.type, transaction.amount)
                        }
                      ]}>
                        {getTransactionTypeLabel(transaction.type)}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 64 }}>📊</Text>
            <Text style={styles.emptyStateText}>No transactions found</Text>
            <Text style={styles.emptyStateSubtext}>
              {selectedCard || selectedFilter !== 'all' 
                ? 'Try adjusting your filters'
                : 'Your transaction history will appear here'
              }
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginVertical: 16,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  filtersContainer: {
    backgroundColor: '#FFF',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  filtersScrollView: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  filterButton: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#FFF',
  },
  typeFiltersScrollView: {
    paddingHorizontal: 20,
  },
  typeFilterButton: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeFilterButtonActive: {
    backgroundColor: '#007AFF',
  },
  typeFilterButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
    marginLeft: 4,
  },
  typeFilterButtonTextActive: {
    color: '#FFF',
  },
  scrollView: {
    flex: 1,
  },
  dateSection: {
    marginBottom: 24,
  },
  dateHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginHorizontal: 20,
    marginBottom: 12,
    marginTop: 8,
  },
  transactionCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginBottom: 8,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  transactionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
    marginRight: 12,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  transactionCardName: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  transactionTime: {
    fontSize: 12,
    color: '#999',
  },
  transactionAmountContainer: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  transactionBalance: {
    fontSize: 12,
    color: '#666',
  },
  transactionFooter: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  transactionTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  transactionTypeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: 60,
    backgroundColor: '#FFF',
    margin: 20,
    borderRadius: 12,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default HistoryScreen;
