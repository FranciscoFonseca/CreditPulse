import axios from 'axios';
import { CreditCard, Payment, CreditHistory, User } from '../types';

const API_BASE_URL = 'http://localhost:3000'; // JSON Server default port

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Mock data generators
const generateMockCreditCards = (): CreditCard[] => [
  {
    id: '1',
    name: 'Chase Sapphire Preferred',
    cardNumber: '**** **** **** 1234',
    availableCredit: 8500,
    creditLimit: 10000,
    currentBalance: 1500,
    nextPaymentDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    minimumPayment: 25,
    apr: 19.24,
    lastPaymentDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    lastPaymentAmount: 500,
  },
  {
    id: '2',
    name: 'American Express Gold',
    cardNumber: '**** **** **** 5678',
    availableCredit: 12000,
    creditLimit: 15000,
    currentBalance: 3000,
    nextPaymentDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    minimumPayment: 75,
    apr: 18.99,
    lastPaymentDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    lastPaymentAmount: 1000,
  },
  {
    id: '3',
    name: 'Capital One Venture',
    cardNumber: '**** **** **** 9012',
    availableCredit: 6000,
    creditLimit: 8000,
    currentBalance: 2000,
    nextPaymentDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    minimumPayment: 40,
    apr: 20.99,
    lastPaymentDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    lastPaymentAmount: 300,
  },
];

const generateMockPayments = (): Payment[] => [
  {
    id: '1',
    cardId: '1',
    amount: 25,
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    type: 'minimum',
  },
  {
    id: '2',
    cardId: '2',
    amount: 75,
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    type: 'minimum',
  },
  {
    id: '3',
    cardId: '3',
    amount: 40,
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    type: 'minimum',
  },
];

const generateMockCreditHistory = (): CreditHistory[] => [
  {
    id: '1',
    cardId: '1',
    date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    type: 'payment',
    amount: -500,
    description: 'Payment received',
    balance: 1500,
  },
  {
    id: '2',
    cardId: '1',
    date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    type: 'purchase',
    amount: 200,
    description: 'Amazon purchase',
    balance: 2000,
  },
  {
    id: '3',
    cardId: '2',
    date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    type: 'payment',
    amount: -1000,
    description: 'Payment received',
    balance: 3000,
  },
  {
    id: '4',
    cardId: '2',
    date: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
    type: 'purchase',
    amount: 150,
    description: 'Restaurant',
    balance: 4000,
  },
];

const mockUser: User = {
  id: '1',
  name: 'John Doe',
  email: 'john.doe@example.com',
  avatar: 'https://via.placeholder.com/150',
  notificationSettings: {
    paymentReminders: true,
    lowBalance: true,
    paymentDue: true,
  },
};

// API functions
export const apiService = {
  // User
  getUser: async (): Promise<User> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockUser;
  },

  updateUser: async (user: Partial<User>): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return { ...mockUser, ...user };
  },

  // Credit Cards
  getCreditCards: async (): Promise<CreditCard[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return generateMockCreditCards();
  },

  getCreditCard: async (id: string): Promise<CreditCard> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const cards = generateMockCreditCards();
    const card = cards.find(c => c.id === id);
    if (!card) throw new Error('Credit card not found');
    return card;
  },

  updateCreditCard: async (id: string, updates: Partial<CreditCard>): Promise<CreditCard> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const cards = generateMockCreditCards();
    const card = cards.find(c => c.id === id);
    if (!card) throw new Error('Credit card not found');
    return { ...card, ...updates };
  },

  // Payments
  getPayments: async (): Promise<Payment[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return generateMockPayments();
  },

  getPaymentsByCard: async (cardId: string): Promise<Payment[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const payments = generateMockPayments();
    return payments.filter(p => p.cardId === cardId);
  },

  createPayment: async (payment: Omit<Payment, 'id'>): Promise<Payment> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      ...payment,
      id: Date.now().toString(),
    };
  },

  updatePayment: async (id: string, updates: Partial<Payment>): Promise<Payment> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const payments = generateMockPayments();
    const payment = payments.find(p => p.id === id);
    if (!payment) throw new Error('Payment not found');
    return { ...payment, ...updates };
  },

  // Credit History
  getCreditHistory: async (): Promise<CreditHistory[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return generateMockCreditHistory();
  },

  getCreditHistoryByCard: async (cardId: string): Promise<CreditHistory[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const history = generateMockCreditHistory();
    return history.filter(h => h.cardId === cardId);
  },
};

export default api;
