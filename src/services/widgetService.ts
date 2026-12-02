import { NativeModules, Platform } from 'react-native';

// Native module interface for widget communication
interface WidgetBridge {
  updateWidgetData(data: {
    totalBalance: number;
    availableCredit: number;
    nextPaymentDate: string;
    nextPaymentAmount: number;
    creditUtilization: number;
  }): Promise<void>;
  reloadWidget(): Promise<void>;
}

// "2026-12-14" -> "Dec 14, 2026" (parsed as a local date, not UTC)
const formatWidgetDate = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

// Get the native module
const { CreditPulseWidgetBridge: NativeWidgetBridge } = NativeModules as {
  CreditPulseWidgetBridge?: WidgetBridge;
};

export class WidgetService {
  static async updateWidgetData(data: {
    totalBalance: number;
    availableCredit: number;
    nextPaymentDate: string;
    nextPaymentAmount: number;
    creditUtilization: number;
  }): Promise<void> {
    if (Platform.OS !== 'ios') {
      console.log('Widget service only available on iOS');
      return;
    }

    try {
      if (NativeWidgetBridge) {
        await NativeWidgetBridge.updateWidgetData(data);
        console.log('Widget data updated successfully');
      } else {
        console.warn('WidgetBridge native module not available');
      }
    } catch (error) {
      console.error('Error updating widget data:', error);
    }
  }

  static async reloadWidget(): Promise<void> {
    if (Platform.OS !== 'ios') {
      console.log('Widget service only available on iOS');
      return;
    }

    try {
      if (NativeWidgetBridge) {
        await NativeWidgetBridge.reloadWidget();
        console.log('Widget reloaded successfully');
      } else {
        console.warn('WidgetBridge native module not available');
      }
    } catch (error) {
      console.error('Error reloading widget:', error);
    }
  }

  static async syncDataToWidget(storeData: {
    cards: any[];
    payments: any[];
    transactions: any[];
  }): Promise<void> {
    try {
      // Calculate totals
      const totalBalance = storeData.cards.reduce((sum, card) => sum + card.balance, 0);
      const totalAvailableCredit = storeData.cards.reduce((sum, card) => sum + card.availableCredit, 0);
      
      // Find next payment
      const upcomingPayments = storeData.payments
        .filter(payment => !payment.isPaid)
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
      
      const nextPayment = upcomingPayments[0];
      
      // Calculate credit utilization
      const creditUtilization = totalAvailableCredit > 0 
        ? (totalBalance / (totalBalance + totalAvailableCredit)) * 100 
        : 0;

      const widgetData = {
        totalBalance,
        availableCredit: totalAvailableCredit,
        nextPaymentDate: nextPayment ? formatWidgetDate(nextPayment.dueDate) : '',
        nextPaymentAmount: nextPayment?.amount || 0,
        creditUtilization: Math.round(creditUtilization * 10) / 10, // Round to 1 decimal
      };

      await this.updateWidgetData(widgetData);
    } catch (error) {
      console.error('Error syncing data to widget:', error);
    }
  }
}

export default WidgetService;