import React, { useEffect, useState } from 'react';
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
import { StackNavigationProp } from '@react-navigation/stack';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/Ionicons';

import { useStore } from '../store/useStore';
import { apiService } from '../services/api';
import { RootStackParamList } from '../types';
import { CreditCard } from '../types';

type DashboardScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Main'>;

const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<DashboardScreenNavigationProp>();
  const {
    user,
    creditCards,
    isLoading,
    error,
    setUser,
    setCreditCards,
    setLoading,
    setError,
    getTotalAvailableCredit,
    getTotalCreditLimit,
    getTotalCurrentBalance,
    getPaymentDueIn24Hours,
  } = useStore();

  const [refreshing, setRefreshing] = useState(false);
  const [selectedCardIndex, setSelectedCardIndex] = useState(0);

  // Animation values
  const cardAnimation = useSharedValue(0);
  const progressAnimation = useSharedValue(0);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // Animate progress bar based on credit utilization
    const totalLimit = getTotalCreditLimit();
    const totalBalance = getTotalCurrentBalance();
    const utilization = totalLimit > 0 ? totalBalance / totalLimit : 0;
    
    progressAnimation.value = withTiming(utilization, { duration: 1000 });
  }, [creditCards]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [userData, cardsData] = await Promise.all([
        apiService.getUser(),
        apiService.getCreditCards(),
      ]);
      
      setUser(userData);
      setCreditCards(cardsData);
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

  const handleCardPress = (card: CreditCard) => {
    navigation.navigate('CardDetails', { cardId: card.id });
  };

  const handlePaymentPress = () => {
    navigation.navigate('Payments');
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

  const totalAvailableCredit = getTotalAvailableCredit();
  const totalCreditLimit = getTotalCreditLimit();
  const totalCurrentBalance = getTotalCurrentBalance();
  const creditUtilization = totalCreditLimit > 0 ? totalCurrentBalance / totalCreditLimit : 0;
  const paymentDueSoon = getPaymentDueIn24Hours();

  const progressAnimatedStyle = useAnimatedStyle(() => {
    return {
      width: `${interpolate(progressAnimation.value, [0, 1], [0, 100])}%`,
    };
  });

  const cardAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateX: withSpring(cardAnimation.value, {
            damping: 15,
            stiffness: 150,
          }),
        },
      ],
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
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name || 'User'}!</Text>
          <Text style={styles.subtitle}>Here's your credit overview</Text>
        </View>
        {paymentDueSoon && (
          <View style={styles.alertBadge}>
            <Icon name="warning" size={16} color="#FFF" />
          </View>
        )}
      </View>

      {/* Credit Overview Card */}
      <Animated.View style={[styles.overviewCard, cardAnimatedStyle]}>
        <Text style={styles.cardTitle}>Total Available Credit</Text>
        <Text style={styles.availableCreditAmount}>
          {formatCurrency(totalAvailableCredit)}
        </Text>
        
        <View style={styles.creditLimitRow}>
          <Text style={styles.creditLimitLabel}>Credit Limit:</Text>
          <Text style={styles.creditLimitValue}>
            {formatCurrency(totalCreditLimit)}
          </Text>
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
              <Animated.View
                style={[
                  styles.progressBarFill,
                  {
                    backgroundColor: getCreditUtilizationColor(creditUtilization),
                  },
                  progressAnimatedStyle,
                ]}
              />
            </View>
          </View>
        </View>
      </Animated.View>

      {/* Credit Cards */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Credit Cards</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.cardsScrollView}
        >
          {creditCards.map((card, index) => (
            <TouchableOpacity
              key={card.id}
              style={[
                styles.creditCard,
                { backgroundColor: index % 2 === 0 ? '#007AFF' : '#34C759' }
              ]}
              onPress={() => handleCardPress(card)}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.cardName}>{card.name}</Text>
                <Text style={styles.cardNumber}>{card.cardNumber}</Text>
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
                  <Text style={styles.nextPaymentDate}>
                    {formatDate(card.nextPaymentDate)}
                  </Text>
                </View>
                <View style={styles.daysUntilPayment}>
                  <Text style={styles.daysText}>
                    {getDaysUntilPayment(card.nextPaymentDate)} days
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handlePaymentPress}
          >
            <Icon name="card" size={24} color="#007AFF" />
            <Text style={styles.actionButtonText}>Make Payment</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('History')}
          >
            <Icon name="time" size={24} color="#007AFF" />
            <Text style={styles.actionButtonText}>View History</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Payment Reminders */}
      {paymentDueSoon && (
        <View style={styles.reminderCard}>
          <Icon name="warning" size={24} color="#FF9500" />
          <View style={styles.reminderContent}>
            <Text style={styles.reminderTitle}>Payment Due Soon!</Text>
            <Text style={styles.reminderText}>
              You have payments due within 24 hours. Make sure to pay on time to avoid late fees.
            </Text>
          </View>
        </View>
      )}
    </ScrollView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 10,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  alertBadge: {
    backgroundColor: '#FF9500',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overviewCard: {
    backgroundColor: '#FFF',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  availableCreditAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  creditLimitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  creditLimitLabel: {
    fontSize: 14,
    color: '#666',
  },
  creditLimitValue: {
    fontSize: 14,
    fontWeight: '600',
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
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginHorizontal: 20,
    marginBottom: 12,
  },
  cardsScrollView: {
    paddingLeft: 20,
  },
  creditCard: {
    width: 280,
    height: 180,
    borderRadius: 16,
    padding: 20,
    marginRight: 16,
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
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 4,
  },
  cardNumber: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  cardBalance: {
    marginBottom: 20,
  },
  balanceLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 24,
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
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginTop: 8,
  },
  reminderCard: {
    backgroundColor: '#FFF3CD',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#FF9500',
  },
  reminderContent: {
    flex: 1,
    marginLeft: 12,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 4,
  },
  reminderText: {
    fontSize: 14,
    color: '#856404',
    lineHeight: 20,
  },
});

export default DashboardScreen;
