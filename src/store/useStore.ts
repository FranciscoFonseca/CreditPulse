import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { daysFromNow } from '../utils/dates';

export interface CreditCard {
  id: string;
  type: 'VISA' | 'MASTERCARD' | 'AMEX';
  number: string;
  holder: string;
  expiry: string;
  balance: number;
  availableCredit: number;
  color: string;
}

export interface Payment {
  id: string;
  cardId: string;
  amount: number;
  dueDate: string;
  isPaid: boolean;
  description: string;
}

export interface Transaction {
  id: string;
  cardId: string;
  amount: number;
  date: string;
  description: string;
  category: string;
  type: 'payment' | 'purchase' | 'fee';
}

export interface AppSettings {
  notifications: boolean;
  theme: 'light' | 'dark' | 'auto';
  currency: string;
}

interface AppState {
  // Data
  cards: CreditCard[];
  payments: Payment[];
  transactions: Transaction[];
  settings: AppSettings;
  
  // Actions
  addCard: (card: Omit<CreditCard, 'id'>) => void;
  updateCard: (id: string, updates: Partial<CreditCard>) => void;
  deleteCard: (id: string) => void;
  
  addPayment: (payment: Omit<Payment, 'id'>) => void;
  updatePayment: (id: string, updates: Partial<Payment>) => void;
  deletePayment: (id: string) => void;
  
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  
  updateSettings: (settings: Partial<AppSettings>) => void;
  
  // Computed values
  getTotalBalance: () => number;
  getTotalAvailableCredit: () => number;
  getUpcomingPayments: () => Payment[];
  getRecentTransactions: (limit?: number) => Transaction[];
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial data
      cards: [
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
        {
          id: '3',
          type: 'AMEX',
          number: '**** ****** *9012',
          holder: 'JOHN DOE',
          expiry: '03/28',
          balance: 0,
          availableCredit: 12000,
          color: '#0f3460',
        },
      ],
      
      payments: [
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
      ],
      
      transactions: [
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
      ],
      
      settings: {
        notifications: true,
        theme: 'light',
        currency: 'USD',
      },
      
      // Card actions
      addCard: (card) => set((state) => ({
        cards: [...state.cards, { ...card, id: Date.now().toString() }],
      })),
      
      updateCard: (id, updates) => set((state) => ({
        cards: state.cards.map((card) =>
          card.id === id ? { ...card, ...updates } : card
        ),
      })),
      
      deleteCard: (id) => set((state) => ({
        cards: state.cards.filter((card) => card.id !== id),
      })),
      
      // Payment actions
      addPayment: (payment) => set((state) => ({
        payments: [...state.payments, { ...payment, id: Date.now().toString() }],
      })),
      
      updatePayment: (id, updates) => set((state) => ({
        payments: state.payments.map((payment) =>
          payment.id === id ? { ...payment, ...updates } : payment
        ),
      })),
      
      deletePayment: (id) => set((state) => ({
        payments: state.payments.filter((payment) => payment.id !== id),
      })),
      
      // Transaction actions
      addTransaction: (transaction) => set((state) => ({
        transactions: [...state.transactions, { ...transaction, id: Date.now().toString() }],
      })),
      
      updateTransaction: (id, updates) => set((state) => ({
        transactions: state.transactions.map((transaction) =>
          transaction.id === id ? { ...transaction, ...updates } : transaction
        ),
      })),
      
      deleteTransaction: (id) => set((state) => ({
        transactions: state.transactions.filter((transaction) => transaction.id !== id),
      })),
      
      // Settings actions
      updateSettings: (settings) => set((state) => ({
        settings: { ...state.settings, ...settings },
      })),
      
      // Computed values
      getTotalBalance: () => {
        const state = get();
        return state.cards.reduce((total, card) => total + card.balance, 0);
      },
      
      getTotalAvailableCredit: () => {
        const state = get();
        return state.cards.reduce((total, card) => total + card.availableCredit, 0);
      },
      
      getUpcomingPayments: () => {
        const state = get();
        const today = new Date().toISOString().split('T')[0];
        return state.payments
          .filter((payment) => !payment.isPaid && payment.dueDate >= today)
          .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
      },
      
      getRecentTransactions: (limit = 10) => {
        const state = get();
        return state.transactions
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, limit);
      },
    }),
    {
      name: 'creditpulse-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);