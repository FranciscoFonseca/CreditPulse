import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { RouteProp } from '@react-navigation/native';
// import Animated, {
//   useSharedValue,
//   useAnimatedStyle,
//   withSpring,
//   withTiming,
// } from 'react-native-reanimated';
// import Icon from 'react-native-vector-icons/Ionicons';

import { useStore } from '../store/useStore';

type CardDetailsScreenRouteProp = RouteProp<Record<string, { cardId?: string }>, 'CardDetails'>;

const CardDetailsScreen: React.FC = () => {
  const route = useRoute<CardDetailsScreenRouteProp>();
  const navigation = useNavigation();
  const cardIdParam = route.params?.cardId;
  
  const { cards, payments, transactions } = useStore();
  const [card, setCard] = useState<any | null>(null);
  const [cardPayments, setCardPayments] = useState<any[]>([]);
  const [cardHistory, setCardHistory] = useState<any[]>([]);

  // Animation values (temporarily disabled)
  // const cardAnimation = useSharedValue(0);
  // const progressAnimation = useSharedValue(0);

  useEffect(() => {
    if (!cards || cards.length === 0) return;
    const fallbackId = cards[0]?.id;
    const selectedId = cardIdParam || fallbackId;
    const foundCard = (cards || []).find((c) => c.id === selectedId);
    if (foundCard) {
      setCard(foundCard);
      
      // Get payments for this card
      const cardPaymentsList = (payments || []).filter((p) => p.cardId === selectedId);
      setCardPayments(cardPaymentsList);
      
      // Get history for this card
      const cardHistoryList = (transactions || []).filter((t) => t.cardId === selectedId);
      setCardHistory(cardHistoryList);
      
      // Animate card appearance (temporarily disabled)
      // cardAnimation.value = withSpring(1, { duration: 800 });
      
      // Animate progress bar (temporarily disabled)
      // const utilization = foundCard.creditLimit > 0 ? foundCard.currentBalance / foundCard.creditLimit : 0;
      // progressAnimation.value = withTiming(utilization, { duration: 1000 });
    }
  }, [cardIdParam, cards, payments, transactions]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDaysUntilPayment = (dateString: string) => {
    const paymentDate = new Date(dateString);
    const today = new Date();
    const diffTime = paymentDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getCreditUtilizationColor = (utilization: number) => {
    if (utilization < 0.3) return '#4CAF50';
    if (utilization < 0.7) return '#FF9800';
    return '#F44336';
  };

  const getTransactionColor = (amount: number) => (amount > 0 ? '#4CAF50' : '#F44336');

  const handleMakePayment = () => {
    navigation.navigate('Payments');
  };

  const handleViewHistory = () => {
    navigation.navigate('History');
  };

  // const cardAnimatedStyle = useAnimatedStyle(() => {
  //   return {
  //     opacity: cardAnimation.value,
  //     transform: [
  //       {
  //         scale: withSpring(cardAnimation.value, {
  //           damping: 15,
  //           stiffness: 150,
  //         }),
  //       },
  //     ],
  //   };
  // });

  // const progressAnimatedStyle = useAnimatedStyle(() => {
  //   return {
  //     width: `${progressAnimation.value * 100}%`,
  //   };
  // });

  if (!card) {
    return (
      <View style={styles.errorContainer}>
        <Text style={{ fontSize: 36 }}>❗️</Text>
        <Text style={styles.errorText}>Card not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const creditLimit = card ? card.balance + card.availableCredit : 0;
  const creditUtilization = creditLimit > 0 && card ? card.balance / creditLimit : 0;
  const upcomingPayments = cardPayments.filter((p) => !p.isPaid);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backIconBtn}>
          <Text style={{ fontSize: 18 }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Card Details</Text>
        <View style={{ width: 32 }} />
      </View>
      <ScrollView>
      {/* Credit Card */}
      <View style={styles.creditCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardName}>{card.type}</Text>
          <Text style={styles.cardNumber}>{card.number}</Text>
        </View>
        
        <View style={styles.cardBalance}>
          <Text style={styles.balanceLabel}>Available Credit</Text>
          <Text style={styles.balanceAmount}>
            {formatCurrency(card.availableCredit)}
          </Text>
        </View>

        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.nextPaymentLabel}>Next Payment</Text>
            <Text style={styles.nextPaymentDate}>{upcomingPayments[0] ? formatDate(upcomingPayments[0].dueDate) : 'N/A'}</Text>
          </View>
          <View style={styles.daysUntilPayment}>
            <Text style={styles.daysText}>
              {upcomingPayments[0] ? getDaysUntilPayment(upcomingPayments[0].dueDate) : '-'} days
            </Text>
          </View>
        </View>
      </View>

      {/* Credit Overview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Credit Overview</Text>
        
        <View style={styles.overviewGrid}>
          <View style={styles.overviewItem}>
            <Text style={styles.overviewLabel}>Credit Limit</Text>
            <Text style={styles.overviewValue}>
              {formatCurrency(creditLimit)}
            </Text>
          </View>
          
          <View style={styles.overviewItem}>
            <Text style={styles.overviewLabel}>Current Balance</Text>
            <Text style={styles.overviewValue}>
              {formatCurrency(card.balance)}
            </Text>
          </View>
          
          <View style={styles.overviewItem}>
            <Text style={styles.overviewLabel}>Available Credit</Text>
            <Text style={[styles.overviewValue, { color: '#4CAF50' }]}>
              {formatCurrency(card.availableCredit)}
            </Text>
          </View>
          
          <View style={styles.overviewItem}>
            <Text style={styles.overviewLabel}>APR</Text>
            <Text style={styles.overviewValue}>—</Text>
          </View>
        </View>

        <View style={styles.utilizationContainer}>
          <View style={styles.utilizationHeader}>
            <Text style={styles.utilizationLabel}>Credit Utilization</Text>
            <Text style={[
              styles.utilizationPercentage,
              { color: getCreditUtilizationColor(creditUtilization) }
            ]}>
              {(creditUtilization * 100).toFixed(1)}%
            </Text>
          </View>
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBarBackground}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    backgroundColor: getCreditUtilizationColor(creditUtilization),
                    width: `${creditUtilization * 100}%`,
                  },
                ]}
              />
            </View>
          </View>
        </View>
      </View>

      {/* Payment Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Payment Information</Text>
        
        <View style={styles.paymentInfoGrid}>
          <View style={styles.paymentInfoItem}>
            <Text style={styles.paymentInfoLabel}>Minimum Payment</Text>
            <Text style={styles.paymentInfoValue}>
              {formatCurrency(Math.max(25, Math.round((card.balance * 0.02) * 100) / 100))}
            </Text>
          </View>
          
          <View style={styles.paymentInfoItem}>
            <Text style={styles.paymentInfoLabel}>Next Payment Due</Text>
            <Text style={styles.paymentInfoValue}>
              {upcomingPayments[0] ? formatDate(upcomingPayments[0].dueDate) : '—'}
            </Text>
          </View>
          
          <View style={styles.paymentInfoItem}>
            <Text style={styles.paymentInfoLabel}>Last Payment</Text>
            <Text style={styles.paymentInfoValue}>—</Text>
          </View>
        </View>
      </View>

      {/* Upcoming Payments */}
      {upcomingPayments.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Payments</Text>
          
          {upcomingPayments.map((payment) => (
            <View key={payment.id} style={styles.paymentItem}>
              <View style={styles.paymentItemInfo}>
                <Text style={styles.paymentItemDate}>
                  {formatDate(payment.dueDate)}
                </Text>
                <Text style={styles.paymentItemType}>
                  Scheduled Payment
                </Text>
              </View>
              <Text style={styles.paymentItemAmount}>
                {formatCurrency(payment.amount)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Recent Transactions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        
        {cardHistory.slice(0, 5).map((transaction) => (
            <View key={transaction.id} style={styles.transactionItem}>
            <View style={styles.transactionIcon}>
              <Text>{transaction.amount > 0 ? '⬇️' : '💳'}</Text>
            </View>
            
            <View style={styles.transactionInfo}>
              <Text style={styles.transactionDescription}>
                {transaction.description}
              </Text>
              <Text style={styles.transactionDate}>
                {formatDate(transaction.date)}
              </Text>
            </View>
            
            <Text style={[
              styles.transactionAmount,
              { color: getTransactionColor(transaction.amount) }
            ]}>
              {transaction.amount > 0 ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount))}
            </Text>
          </View>
        ))}
        
        {cardHistory.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 28 }}>🕒</Text>
            <Text style={styles.emptyStateText}>No recent transactions</Text>
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actionsSection}>
        <TouchableOpacity style={styles.actionButton} onPress={handleMakePayment}>
          <Text style={{ color: '#FFF', fontSize: 16 }}>💳</Text>
          <Text style={styles.actionButtonText}>Make Payment</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.actionButton, styles.secondaryButton]} onPress={handleViewHistory}>
          <Text style={{ color: '#007AFF', fontSize: 16 }}>🕒</Text>
          <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>View Full History</Text>
        </TouchableOpacity>
      </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backIconBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#FFF',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    marginVertical: 16,
  },
  backButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  creditCard: {
    backgroundColor: '#007AFF',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    height: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  cardHeader: {
    marginBottom: 20,
  },
  cardName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 4,
  },
  cardNumber: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  cardBalance: {
    marginBottom: 20,
  },
  balanceLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  nextPaymentLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 2,
  },
  nextPaymentDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
  daysUntilPayment: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  daysText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFF',
  },
  section: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  overviewItem: {
    width: '48%',
    marginBottom: 16,
  },
  overviewLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  overviewValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  utilizationContainer: {
    marginTop: 8,
  },
  utilizationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  utilizationLabel: {
    fontSize: 14,
    color: '#666',
  },
  utilizationPercentage: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#E5E5E7',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarBackground: {
    flex: 1,
    backgroundColor: '#E5E5E7',
    borderRadius: 4,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  paymentInfoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  paymentInfoItem: {
    width: '48%',
    marginBottom: 16,
  },
  paymentInfoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  paymentInfoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  paymentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  paymentItemInfo: {
    flex: 1,
  },
  paymentItemDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  paymentItemType: {
    fontSize: 14,
    color: '#666',
  },
  paymentItemAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  transactionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 14,
    color: '#666',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    padding: 20,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },
  actionsSection: {
    padding: 20,
    gap: 12,
  },
  actionButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
  },
  secondaryButton: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  secondaryButtonText: {
    color: '#007AFF',
  },
});

export default CardDetailsScreen;
