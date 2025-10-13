import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useStore } from '../store/useStore';

const PaymentsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { cards, payments, updatePayment } = useStore();

  const [refreshing, setRefreshing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);
  const selectedPayment = useMemo(
    () => payments.find((p) => p.id === selectedPaymentId) || null,
    [payments, selectedPaymentId]
  );
  const [paymentAmount, setPaymentAmount] = useState('');

  const onRefresh = async () => {
    setRefreshing(true);
    // Data is local, just simulate refresh delay
    await new Promise((r) => setTimeout(r, 400));
    setRefreshing(false);
  };

  const handleMakePayment = (paymentId: string, suggestedAmount: number) => {
    setSelectedPaymentId(paymentId);
    setPaymentAmount(String(suggestedAmount));
    setShowPaymentModal(true);
  };

  const handlePaymentSubmit = async () => {
    if (!selectedPaymentId || !paymentAmount) return;

    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid payment amount.');
      return;
    }

    // Mark payment as paid
    updatePayment(selectedPaymentId, { isPaid: true, amount });
    setShowPaymentModal(false);
    Alert.alert('Success', 'Payment submitted successfully!');
  };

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

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'failed': return '#F44336';
      default: return '#666';
    }
  };

  // replaced icon mapping with simple emoji text elsewhere

  const upcomingPayments = useMemo(() => {
    const today = new Date();
    return payments.filter((p) => !p.isPaid && new Date(p.dueDate) >= today);
  }, [payments]);

  const recentPayments = useMemo(() => {
    return payments
      .filter((p) => p.isPaid)
      .sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime())
      .slice(0, 5);
  }, [payments]);

  // const modalAnimatedStyle = useAnimatedStyle(() => {
  //   return {
  //     opacity: modalAnimation.value,
  //     transform: [
  //       {
  //         scale: withSpring(modalAnimation.value, {
  //           damping: 15,
  //           stiffness: 150,
  //         }),
  //       },
  //     ],
  //   };
  // });

  // const buttonAnimatedStyle = useAnimatedStyle(() => {
  //   return {
  //     transform: [{ scale: buttonAnimation.value }],
  //   };
  // });

  // no remote loading/error handling; data is local

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Upcoming Payments */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Payments</Text>
          {upcomingPayments.length > 0 ? (
            upcomingPayments.map((payment) => {
              const card = cards.find(c => c.id === payment.cardId);
              const daysUntil = getDaysUntilPayment(payment.dueDate);
              
              return (
                <TouchableOpacity
                  key={payment.id}
                  style={styles.paymentCard}
                  onPress={() => navigation.navigate('PaymentDetails', { paymentId: payment.id })}
                >
                  <View style={styles.paymentHeader}>
                    <View>
                      <Text style={styles.cardName}>{card ? card.type : 'Unknown Card'}</Text>
                      <Text style={styles.paymentDate}>{formatDate(payment.dueDate)}</Text>
                    </View>
                    <View style={styles.paymentAmountContainer}>
                      <Text style={styles.paymentAmount}>
                        {formatCurrency(payment.amount)}
                      </Text>
                      <View style={[
                        styles.daysBadge,
                        { backgroundColor: daysUntil <= 3 ? '#FF9500' : '#007AFF' }
                      ]}>
                        <Text style={styles.daysText}>
                          {daysUntil} day{daysUntil !== 1 ? 's' : ''}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.paymentFooter}>
                    <View style={styles.paymentTypeContainer}>
                      <Text>💳</Text>
                      <Text style={styles.paymentType}>
                        Scheduled Payment
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.payNowButton}
                      onPress={() => handleMakePayment(payment.id, payment.amount)}
                    >
                      <Text style={styles.payNowText}>Pay Now</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Text style={{ fontSize: 40 }}>✅</Text>
              <Text style={styles.emptyStateText}>No upcoming payments</Text>
              <Text style={styles.emptyStateSubtext}>You're all caught up!</Text>
            </View>
          )}
        </View>

        {/* Credit Cards */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Make a Payment</Text>
          {cards.map((card) => (
            <View key={card.id} style={styles.cardItem}>
              <View style={styles.cardInfo}>
                <Text style={styles.cardName}>{card.type}</Text>
                <Text style={styles.cardNumber}>{card.number}</Text>
                <View style={styles.cardBalanceRow}>
                  <Text style={styles.balanceLabel}>Balance:</Text>
                  <Text style={styles.balanceAmount}>{formatCurrency(card.balance)}</Text>
                </View>
                <View style={styles.cardBalanceRow} />
              </View>
              <TouchableOpacity
                style={styles.makePaymentButton}
                onPress={() => {
                  const firstUpcoming = upcomingPayments.find((p) => p.cardId === card.id);
                  if (firstUpcoming) handleMakePayment(firstUpcoming.id, firstUpcoming.amount);
                  else Alert.alert('No payment scheduled', 'There are no upcoming payments for this card.');
                }}
              >
                <Text style={styles.makePaymentText}>Pay</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Recent Payments */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Payments</Text>
          {recentPayments.length > 0 ? (
            recentPayments.map((payment) => {
              const card = cards.find(c => c.id === payment.cardId);
              
              return (
                <TouchableOpacity
                  key={payment.id}
                  style={styles.recentPaymentCard}
                  onPress={() => navigation.navigate('PaymentDetails', { paymentId: payment.id })}
                >
                  <View style={styles.recentPaymentHeader}>
                    <View style={styles.recentPaymentInfo}>
                      <Text style={styles.cardName}>{card ? card.type : 'Unknown Card'}</Text>
                      <Text style={styles.paymentDate}>{formatDate(payment.dueDate)}</Text>
                    </View>
                    <View style={styles.recentPaymentAmount}>
                      <Text style={styles.paymentAmount}>
                        {formatCurrency(payment.amount)}
                      </Text>
                      <View style={styles.statusContainer}>
                        <Text style={styles.statusText}>✅ Paid</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Text style={{ fontSize: 40 }}>🕒</Text>
              <Text style={styles.emptyStateText}>No recent payments</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Payment Modal */}
      <Modal
        visible={showPaymentModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPaymentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Make Payment</Text>
              <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                <Text style={{ fontSize: 18 }}>✖️</Text>
              </TouchableOpacity>
            </View>

            {selectedPayment && (
              <>
                <View style={styles.selectedCardInfo}>
                  <Text style={styles.selectedCardName}>Payment</Text>
                  <Text style={styles.selectedCardNumber}>Due: {formatDate(selectedPayment.dueDate)}</Text>
                  <Text style={styles.selectedCardBalance}>
                    Amount: {formatCurrency(selectedPayment.amount)}
                  </Text>
                </View>
                

                <View style={styles.amountInputContainer}>
                  <Text style={styles.amountLabel}>Payment Amount</Text>
                  <TextInput
                    style={styles.amountInput}
                    value={paymentAmount}
                    onChangeText={setPaymentAmount}
                    placeholder="0.00"
                    keyboardType="numeric"
                    editable={paymentType === 'custom'}
                  />
                </View>

                <TouchableOpacity
                  style={styles.submitButton}
                  onPress={handlePaymentSubmit}
                >
                  <Text style={styles.submitButtonText}>Submit Payment</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scrollView: {
    flex: 1,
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginHorizontal: 20,
    marginBottom: 12,
  },
  paymentCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  paymentDate: {
    fontSize: 14,
    color: '#666',
  },
  paymentAmountContainer: {
    alignItems: 'flex-end',
  },
  paymentAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  daysBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  daysText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFF',
  },
  paymentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paymentTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentType: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  payNowButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  payNowText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  cardItem: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardInfo: {
    flex: 1,
  },
  cardNumber: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  cardBalanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#666',
  },
  balanceAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  makePaymentButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  makePaymentText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  recentPaymentCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  recentPaymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recentPaymentInfo: {
    flex: 1,
  },
  recentPaymentAmount: {
    alignItems: 'flex-end',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    borderRadius: 12,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginTop: 12,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  selectedCardInfo: {
    backgroundColor: '#F2F2F7',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  selectedCardName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  selectedCardNumber: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  selectedCardBalance: {
    fontSize: 14,
    color: '#666',
  },
  paymentTypeSelector: {
    marginBottom: 20,
  },
  paymentTypeButton: {
    backgroundColor: '#F2F2F7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  paymentTypeButtonActive: {
    backgroundColor: '#007AFF',
  },
  paymentTypeButtonText: {
    fontSize: 16,
    color: '#1C1C1E',
    textAlign: 'center',
  },
  paymentTypeButtonTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  amountInputContainer: {
    marginBottom: 20,
  },
  amountLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  amountInput: {
    borderWidth: 1,
    borderColor: '#E5E5E7',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFF',
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PaymentsScreen;
