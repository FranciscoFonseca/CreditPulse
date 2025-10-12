import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AppState, CreditCard, Payment, CreditHistory, User } from '../types';

interface CreditStore extends AppState {
  // Actions
  setUser: (user: User) => void;
  setCreditCards: (cards: CreditCard[]) => void;
  addCreditCard: (card: CreditCard) => void;
  updateCreditCard: (id: string, updates: Partial<CreditCard>) => void;
  setPayments: (payments: Payment[]) => void;
  addPayment: (payment: Payment) => void;
  updatePayment: (id: string, updates: Partial<Payment>) => void;
  setCreditHistory: (history: CreditHistory[]) => void;
  addCreditHistory: (history: CreditHistory) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // Computed values
  getTotalAvailableCredit: () => number;
  getTotalCreditLimit: () => number;
  getTotalCurrentBalance: () => number;
  getUpcomingPayments: () => Payment[];
  getPaymentDueIn24Hours: () => boolean;
}

export const useStore = create<CreditStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      creditCards: [],
      payments: [],
      creditHistory: [],
      isLoading: false,
      error: null,

      // Actions
      setUser: (user) => set({ user }),
      
      setCreditCards: (creditCards) => set({ creditCards }),
      
      addCreditCard: (card) => set((state) => ({
        creditCards: [...state.creditCards, card]
      })),
      
      updateCreditCard: (id, updates) => set((state) => ({
        creditCards: state.creditCards.map(card =>
          card.id === id ? { ...card, ...updates } : card
        )
      })),
      
      setPayments: (payments) => set({ payments }),
      
      addPayment: (payment) => set((state) => ({
        payments: [...state.payments, payment]
      })),
      
      updatePayment: (id, updates) => set((state) => ({
        payments: state.payments.map(payment =>
          payment.id === id ? { ...payment, ...updates } : payment
        )
      })),
      
      setCreditHistory: (creditHistory) => set({ creditHistory }),
      
      addCreditHistory: (history) => set((state) => ({
        creditHistory: [...state.creditHistory, history]
      })),
      
      setLoading: (isLoading) => set({ isLoading }),
      
      setError: (error) => set({ error }),
      
      clearError: () => set({ error: null }),

      // Computed values
      getTotalAvailableCredit: () => {
        const { creditCards } = get();
        return creditCards.reduce((total, card) => total + card.availableCredit, 0);
      },

      getTotalCreditLimit: () => {
        const { creditCards } = get();
        return creditCards.reduce((total, card) => total + card.creditLimit, 0);
      },

      getTotalCurrentBalance: () => {
        const { creditCards } = get();
        return creditCards.reduce((total, card) => total + card.currentBalance, 0);
      },

      getUpcomingPayments: () => {
        const { payments } = get();
        const now = new Date();
        const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        
        return payments.filter(payment => {
          const paymentDate = new Date(payment.date);
          return paymentDate >= now && paymentDate <= nextWeek && payment.status === 'pending';
        });
      },

      getPaymentDueIn24Hours: () => {
        const { creditCards } = get();
        const now = new Date();
        const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        
        return creditCards.some(card => {
          const paymentDate = new Date(card.nextPaymentDate);
          return paymentDate >= now && paymentDate <= tomorrow;
        });
      },
    }),
    {
      name: 'credit-pulse-storage',
      partialize: (state) => ({
        user: state.user,
        creditCards: state.creditCards,
        payments: state.payments,
        creditHistory: state.creditHistory,
      }),
    }
  )
);
