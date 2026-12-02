import axios from 'axios';
import { CreditCard, Payment, Transaction } from '../store/useStore';
import { daysFromNow } from '../utils/dates';

// Mock API base URL
const API_BASE_URL = 'https://jsonplaceholder.typicode.com';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Mock data for development
const mockCards: CreditCard[] = [
  {
    id: '1',
    type: 'VISA',
    number: '**** **** **** 1234',
    holder: 'JOHN DOE',
    expiry: '12/26',
    balance: 2450,
    availableCredit: 7550,
    color: '#1a1a2e',
  },
  {
    id: '2',
    type: 'MASTERCARD',
    number: '**** **** **** 5678',
    holder: 'JOHN DOE',
    expiry: '08/27',
    balance: 1800,
    availableCredit: 5200,
    color: '#16213e',
  },
];

const mockPayments: Payment[] = [
  {
    id: '1',
    cardId: '1',
    amount: 125,
    dueDate: daysFromNow(12),
    isPaid: false,
    description: 'Monthly payment',
  },
  {
    id: '2',
    cardId: '2',
    amount: 85,
    dueDate: daysFromNow(17),
    isPaid: false,
    description: 'Monthly payment',
  },
];

const mockTransactions: Transaction[] = [
  {
    id: '1',
    cardId: '1',
    amount: 125,
    date: daysFromNow(-1),
    description: 'Payment received',
    category: 'Payment',
    type: 'payment',
  },
  {
    id: '2',
    cardId: '1',
    amount: -45.50,
    date: daysFromNow(-2),
    description: 'Grocery Store',
    category: 'Food',
    type: 'purchase',
  },
  {
    id: '3',
    cardId: '1',
    amount: -89.99,
    date: daysFromNow(-3),
    description: 'Online Purchase',
    category: 'Shopping',
    type: 'purchase',
  },
];

// API Service Class
export class ApiService {
  // Cards
  static async getCards(): Promise<CreditCard[]> {
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      return mockCards;
    } catch (error) {
      console.error('Error fetching cards:', error);
      throw error;
    }
  }

  static async createCard(card: Omit<CreditCard, 'id'>): Promise<CreditCard> {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const newCard: CreditCard = {
        ...card,
        id: Date.now().toString(),
      };
      return newCard;
    } catch (error) {
      console.error('Error creating card:', error);
      throw error;
    }
  }

  static async updateCard(id: string, updates: Partial<CreditCard>): Promise<CreditCard> {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const card = mockCards.find(c => c.id === id);
      if (!card) throw new Error('Card not found');
      return { ...card, ...updates };
    } catch (error) {
      console.error('Error updating card:', error);
      throw error;
    }
  }

  static async deleteCard(id: string): Promise<void> {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      // Mock deletion
    } catch (error) {
      console.error('Error deleting card:', error);
      throw error;
    }
  }

  // Payments
  static async getPayments(): Promise<Payment[]> {
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      return mockPayments;
    } catch (error) {
      console.error('Error fetching payments:', error);
      throw error;
    }
  }

  static async createPayment(payment: Omit<Payment, 'id'>): Promise<Payment> {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const newPayment: Payment = {
        ...payment,
        id: Date.now().toString(),
      };
      return newPayment;
    } catch (error) {
      console.error('Error creating payment:', error);
      throw error;
    }
  }

  static async updatePayment(id: string, updates: Partial<Payment>): Promise<Payment> {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const payment = mockPayments.find(p => p.id === id);
      if (!payment) throw new Error('Payment not found');
      return { ...payment, ...updates };
    } catch (error) {
      console.error('Error updating payment:', error);
      throw error;
    }
  }

  static async deletePayment(id: string): Promise<void> {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      // Mock deletion
    } catch (error) {
      console.error('Error deleting payment:', error);
      throw error;
    }
  }

  // Transactions
  static async getTransactions(): Promise<Transaction[]> {
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      return mockTransactions;
    } catch (error) {
      console.error('Error fetching transactions:', error);
      throw error;
    }
  }

  static async createTransaction(transaction: Omit<Transaction, 'id'>): Promise<Transaction> {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const newTransaction: Transaction = {
        ...transaction,
        id: Date.now().toString(),
      };
      return newTransaction;
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw error;
    }
  }

  // Credit Score (mock)
  static async getCreditScore(): Promise<{ score: number; lastUpdated: string }> {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return {
        score: 750,
        lastUpdated: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error fetching credit score:', error);
      throw error;
    }
  }

  // Analytics
  static async getSpendingAnalytics(): Promise<{
    monthlySpending: number;
    categoryBreakdown: { category: string; amount: number; percentage: number }[];
    trend: 'up' | 'down' | 'stable';
  }> {
    try {
      await new Promise(resolve => setTimeout(resolve, 1200));
      return {
        monthlySpending: 1250.50,
        categoryBreakdown: [
          { category: 'Food', amount: 450.25, percentage: 36 },
          { category: 'Shopping', amount: 320.75, percentage: 26 },
          { category: 'Transportation', amount: 180.50, percentage: 14 },
          { category: 'Entertainment', amount: 150.00, percentage: 12 },
          { category: 'Other', amount: 149.00, percentage: 12 },
        ],
        trend: 'down',
      };
    } catch (error) {
      console.error('Error fetching analytics:', error);
      throw error;
    }
  }
}

export default api;