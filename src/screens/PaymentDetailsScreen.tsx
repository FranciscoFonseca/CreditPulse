import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
// Icons replaced with emojis

import { useStore } from '../store/useStore';
import { RootStackParamList } from '../types';
import { Payment, CreditCard } from '../types';

type PaymentDetailsScreenRouteProp = RouteProp<RootStackParamList, 'PaymentDetails'>;
type PaymentDetailsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'PaymentDetails'>;

const PaymentDetailsScreen: React.FC = () => {
  const route = useRoute<PaymentDetailsScreenRouteProp>();
  const navigation = useNavigation<PaymentDetailsScreenNavigationProp>();
  const { paymentId } = route.params;
  
  const { payments, creditCards } = useStore();
  const [payment, setPayment] = useState<Payment | null>(null);
  const [card, setCard] = useState<CreditCard | null>(null);

  useEffect(() => {
    const foundPayment = payments.find(p => p.id === paymentId);
    if (foundPayment) {
      setPayment(foundPayment);
      const foundCard = creditCards.find(c => c.id === foundPayment.cardId);
      setCard(foundCard || null);
    }
  }, [paymentId, payments, creditCards]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'failed': return '#F44336';
      default: return '#666';
    }
  };

  const getStatusEmoji = (status: string) => {
    switch (status) {
      case 'completed': return '✅';
      case 'pending': return '⏳';
      case 'failed': return '❌';
      default: return 'ℹ️';
    }
  };

  if (!payment) {
    return (
      <View style={styles.errorContainer}>
        <Text style={{ fontSize: 40 }}>❗️</Text>
        <Text style={styles.errorText}>Payment not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.statusContainer}>
          <Text style={{ fontSize: 28 }}>
            {getStatusEmoji(payment.status)}
          </Text>
          <Text style={[
            styles.statusText,
            { color: getStatusColor(payment.status) }
          ]}>
            {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
          </Text>
        </View>
        
        <Text style={styles.amount}>
          {formatCurrency(payment.amount)}
        </Text>
      </View>

      {/* Payment Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Payment Details</Text>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Card</Text>
          <Text style={styles.detailValue}>
            {card?.name || 'Unknown Card'}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Card Number</Text>
          <Text style={styles.detailValue}>
            {card?.cardNumber || '**** **** **** ****'}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Payment Type</Text>
          <Text style={styles.detailValue}>
            {payment.type.charAt(0).toUpperCase() + payment.type.slice(1)} Payment
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Amount</Text>
          <Text style={styles.detailValue}>
            {formatCurrency(payment.amount)}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Date</Text>
          <Text style={styles.detailValue}>
            {formatDate(payment.date)}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Time</Text>
          <Text style={styles.detailValue}>
            {formatTime(payment.date)}
          </Text>
        </View>
      </View>

      {/* Card Information */}
      {card && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Card Information</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Available Credit</Text>
            <Text style={[styles.detailValue, { color: '#4CAF50' }]}>
              {formatCurrency(card.availableCredit)}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Credit Limit</Text>
            <Text style={styles.detailValue}>
              {formatCurrency(card.creditLimit)}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Current Balance</Text>
            <Text style={styles.detailValue}>
              {formatCurrency(card.currentBalance)}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>APR</Text>
            <Text style={styles.detailValue}>
              {card.apr}%
            </Text>
          </View>
        </View>
      )}

      {/* Actions */}
      <View style={styles.actionsSection}>
        {payment.status === 'pending' && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => Alert.alert('Payment', 'Payment processing feature coming soon!')}
          >
            <Text style={{ color: '#FFF', marginRight: 6 }}>🔄</Text>
            <Text style={styles.actionButtonText}>Retry Payment</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={[styles.actionButton, styles.secondaryButton]}
          onPress={() => Alert.alert('Receipt', 'Receipt feature coming soon!')}
        >
          <Text style={{ color: '#007AFF', marginRight: 6 }}>🧾</Text>
          <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>
            View Receipt
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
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
  header: {
    backgroundColor: '#FFF',
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  amount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1C1C1E',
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
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  detailLabel: {
    fontSize: 16,
    color: '#666',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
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

export default PaymentDetailsScreen;
