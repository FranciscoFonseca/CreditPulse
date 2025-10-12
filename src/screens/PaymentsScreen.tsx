import React, { useEffect, useState } from 'react';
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
import { StackNavigationProp } from '@react-navigation/stack';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/Ionicons';

import { useStore } from '../store/useStore';
import { apiService } from '../services/api';
import { RootStackParamList } from '../types';
import { Payment, CreditCard } from '../types';

type PaymentsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Main'>;

const PaymentsScreen: React.FC = () => {
  const navigation = useNavigation<PaymentsScreenNavigationProp>();
  const {
    creditCards,
    payments,
    isLoading,
    error,
    setCreditCards,
    setPayments,
    setLoading,
    setError,
    addPayment,
    updatePayment,
  } = useStore();

  const [refreshing, setRefreshing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedCard, setSelectedCard] = useState<CreditCard | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentType, setPaymentType] = useState<'minimum' | 'full' | 'custom'>('minimum');

  // Animation values
  const modalAnimation = useSharedValue(0);
  const buttonAnimation = useSharedValue(1);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [cardsData, paymentsData] = await Promise.all([
        apiService.getCreditCards(),
        apiService.getPayments(),
      ]);
      
      setCreditCards(cardsData);
      setPayments(paymentsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleMakePayment = (card: CreditCard) => {
    setSelectedCard(card);
    setPaymentAmount(card.minimumPayment.toString());
    setPaymentType('minimum');
    setShowPaymentModal(true);
    
    modalAnimation.value = withTiming(1, { duration: 300 });
  };

  const handlePaymentSubmit = async () => {
    if (!selectedCard || !paymentAmount) return;

    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid payment amount.');
      return;
    }

    if (amount > selectedCard.currentBalance) {
      Alert.alert('Invalid Amount', 'Payment amount cannot exceed current balance.');
      return;
    }

    try {
      setLoading(true);
      
      const newPayment: Omit<Payment, 'id'> = {
        cardId: selectedCard.id,
        amount,
        date: new Date().toISOString(),
        status: 'pending',
        type: paymentType,
      };

      const createdPayment = await apiService.createPayment(newPayment);
      addPayment(createdPayment);
      
      // Update card balance
      const updatedCard = {
        ...selectedCard,
        currentBalance: selectedCard.currentBalance - amount,
        availableCredit: selectedCard.availableCredit + amount,
      };
      
      setCreditCards(creditCards.map(card => 
        card.id === selectedCard.id ? updatedCard : card
      ));

      setShowPaymentModal(false);
      modalAnimation.value = withTiming(0, { duration: 300 });
      
      Alert.alert('Success', 'Payment submitted successfully!');
    } catch (err) {
      Alert.alert('Error', 'Failed to submit payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentTypeChange = (type: 'minimum' | 'full' | 'custom') => {
    setPaymentType(type);
    
    if (selectedCard) {
      switch (type) {
        case 'minimum':
          setPaymentAmount(selectedCard.minimumPayment.toString());
          break;
        case 'full':
          setPaymentAmount(selectedCard.currentBalance.toString());
          break;
        case 'custom':
          setPaymentAmount('');
          break;
      }
    }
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

  const getPaymentStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return 'checkmark-circle';
      case 'pending': return 'time';
      case 'failed': return 'close-circle';
      default: return 'help-circle';
    }
  };

  const upcomingPayments = payments.filter(payment => {
    const paymentDate = new Date(payment.date);
    const today = new Date();
    return paymentDate >= today && payment.status === 'pending';
  });

  const recentPayments = payments
    .filter(payment => payment.status === 'completed')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const modalAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: modalAnimation.value,
      transform: [
        {
          scale: withSpring(modalAnimation.value, {
            damping: 15,
            stiffness: 150,
          }),
        },
      ],
    };
  });

  const buttonAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonAnimation.value }],
    };
  });

  if (isLoading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-circle" size={48} color="#F44336" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadData}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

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
              const card = creditCards.find(c => c.id === payment.cardId);
              const daysUntil = getDaysUntilPayment(payment.date);
              
              return (
                <TouchableOpacity
                  key={payment.id}
                  style={styles.paymentCard}
                  onPress={() => navigation.navigate('PaymentDetails', { paymentId: payment.id })}
                >
                  <View style={styles.paymentHeader}>
                    <View>
                      <Text style={styles.cardName}>{card?.name || 'Unknown Card'}</Text>
                      <Text style={styles.paymentDate}>{formatDate(payment.date)}</Text>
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
                      <Icon name="card" size={16} color="#666" />
                      <Text style={styles.paymentType}>
                        {payment.type.charAt(0).toUpperCase() + payment.type.slice(1)} Payment
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.payNowButton}
                      onPress={() => card && handleMakePayment(card)}
                    >
                      <Text style={styles.payNowText}>Pay Now</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Icon name="checkmark-circle" size={48} color="#4CAF50" />
              <Text style={styles.emptyStateText}>No upcoming payments</Text>
              <Text style={styles.emptyStateSubtext}>You're all caught up!</Text>
            </View>
          )}
        </View>

        {/* Credit Cards */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Make a Payment</Text>
          {creditCards.map((card) => (
            <View key={card.id} style={styles.cardItem}>
              <View style={styles.cardInfo}>
                <Text style={styles.cardName}>{card.name}</Text>
                <Text style={styles.cardNumber}>{card.cardNumber}</Text>
                <View style={styles.cardBalanceRow}>
                  <Text style={styles.balanceLabel}>Balance:</Text>
                  <Text style={styles.balanceAmount}>
                    {formatCurrency(card.currentBalance)}
                  </Text>
                </View>
                <View style={styles.cardBalanceRow}>
                  <Text style={styles.balanceLabel}>Min Payment:</Text>
                  <Text style={styles.balanceAmount}>
                    {formatCurrency(card.minimumPayment)}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.makePaymentButton}
                onPress={() => handleMakePayment(card)}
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
              const card = creditCards.find(c => c.id === payment.cardId);
              
              return (
                <TouchableOpacity
                  key={payment.id}
                  style={styles.recentPaymentCard}
                  onPress={() => navigation.navigate('PaymentDetails', { paymentId: payment.id })}
                >
                  <View style={styles.recentPaymentHeader}>
                    <View style={styles.recentPaymentInfo}>
                      <Text style={styles.cardName}>{card?.name || 'Unknown Card'}</Text>
                      <Text style={styles.paymentDate}>{formatDate(payment.date)}</Text>
                    </View>
                    <View style={styles.recentPaymentAmount}>
                      <Text style={styles.paymentAmount}>
                        {formatCurrency(payment.amount)}
                      </Text>
                      <View style={styles.statusContainer}>
                        <Icon
                          name={getPaymentStatusIcon(payment.status)}
                          size={16}
                          color={getPaymentStatusColor(payment.status)}
                        />
                        <Text style={[
                          styles.statusText,
                          { color: getPaymentStatusColor(payment.status) }
                        ]}>
                          {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                        </Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Icon name="time" size={48} color="#666" />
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
          <Animated.View style={[styles.modalContent, modalAnimatedStyle]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Make Payment</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowPaymentModal(false);
                  modalAnimation.value = withTiming(0, { duration: 300 });
                }}
              >
                <Icon name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {selectedCard && (
              <>
                <View style={styles.selectedCardInfo}>
                  <Text style={styles.selectedCardName}>{selectedCard.name}</Text>
                  <Text style={styles.selectedCardNumber}>{selectedCard.cardNumber}</Text>
                  <Text style={styles.selectedCardBalance}>
                    Current Balance: {formatCurrency(selectedCard.currentBalance)}
                  </Text>
                </View>

                <View style={styles.paymentTypeSelector}>
                  <TouchableOpacity
                    style={[
                      styles.paymentTypeButton,
                      paymentType === 'minimum' && styles.paymentTypeButtonActive
                    ]}
                    onPress={() => handlePaymentTypeChange('minimum')}
                  >
                    <Text style={[
                      styles.paymentTypeButtonText,
                      paymentType === 'minimum' && styles.paymentTypeButtonTextActive
                    ]}>
                      Minimum ({formatCurrency(selectedCard.minimumPayment)})
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[
                      styles.paymentTypeButton,
                      paymentType === 'full' && styles.paymentTypeButtonActive
                    ]}
                    onPress={() => handlePaymentTypeChange('full')}
                  >
                    <Text style={[
                      styles.paymentTypeButtonText,
                      paymentType === 'full' && styles.paymentTypeButtonTextActive
                    ]}>
                      Full Balance ({formatCurrency(selectedCard.currentBalance)})
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[
                      styles.paymentTypeButton,
                      paymentType === 'custom' && styles.paymentTypeButtonActive
                    ]}
                    onPress={() => handlePaymentTypeChange('custom')}
                  >
                    <Text style={[
                      styles.paymentTypeButtonText,
                      paymentType === 'custom' && styles.paymentTypeButtonTextActive
                    ]}>
                      Custom Amount
                    </Text>
                  </TouchableOpacity>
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

                <Animated.View style={buttonAnimatedStyle}>
                  <TouchableOpacity
                    style={styles.submitButton}
                    onPress={handlePaymentSubmit}
                    onPressIn={() => {
                      buttonAnimation.value = withTiming(0.95, { duration: 100 });
                    }}
                    onPressOut={() => {
                      buttonAnimation.value = withTiming(1, { duration: 100 });
                    }}
                  >
                    <Text style={styles.submitButtonText}>Submit Payment</Text>
                  </TouchableOpacity>
                </Animated.View>
              </>
            )}
          </Animated.View>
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
