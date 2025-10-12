export interface CreditCard {
  id: string;
  name: string;
  cardNumber: string;
  availableCredit: number;
  creditLimit: number;
  currentBalance: number;
  nextPaymentDate: string;
  minimumPayment: number;
  apr: number;
  lastPaymentDate?: string;
  lastPaymentAmount?: number;
}

export interface Payment {
  id: string;
  cardId: string;
  amount: number;
  date: string;
  status: 'pending' | 'completed' | 'failed';
  type: 'minimum' | 'full' | 'custom';
}

export interface CreditHistory {
  id: string;
  cardId: string;
  date: string;
  type: 'payment' | 'purchase' | 'fee' | 'interest';
  amount: number;
  description: string;
  balance: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  notificationSettings: {
    paymentReminders: boolean;
    lowBalance: boolean;
    paymentDue: boolean;
  };
}

export interface AppState {
  user: User | null;
  creditCards: CreditCard[];
  payments: Payment[];
  creditHistory: CreditHistory[];
  isLoading: boolean;
  error: string | null;
}

export type RootStackParamList = {
  Main: undefined;
  PaymentDetails: { paymentId: string };
  CardDetails: { cardId: string };
  Settings: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Payments: undefined;
  History: undefined;
  Profile: undefined;
};
