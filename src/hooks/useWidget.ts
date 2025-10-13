import { useEffect } from 'react';
import { Platform } from 'react-native';
import { useStore } from '../store/useStore';
import { widgetService } from '../services/widgetService';

export const useWidget = () => {
  const { cards } = useStore();

  useEffect(() => {
    if (Platform.OS !== 'ios') return;

    const updateWidget = async () => {
      try {
        // Calculate total available credit and other metrics
        const totalAvailableCredit = cards.reduce((total, card) => total + card.availableCredit, 0);
        const totalCreditLimit = cards.reduce((total, card) => total + (card.availableCredit + card.balance), 0);
        const totalCurrentBalance = cards.reduce((total, card) => total + card.balance, 0);
        
        // Find the next payment date
        const nextPayment = cards
          .map(card => ({
            date: new Date(),
            cardName: card.type,
          }))
          .sort((a, b) => a.date.getTime() - b.date.getTime())[0];

        // Calculate billing cycle progress (mock calculation)
        const progress = totalCreditLimit > 0 ? totalCurrentBalance / totalCreditLimit : 0;

        const widgetData = {
          availableCredit: totalAvailableCredit,
          nextPaymentDate: nextPayment ? nextPayment.date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
          }) : 'N/A',
          progress: Math.min(progress, 1), // Cap at 100%
          creditLimit: totalCreditLimit,
          currentBalance: totalCurrentBalance,
        };

        console.log('useWidget: About to update widget with data:', widgetData);
        await widgetService.updateWidgetData(widgetData);
        console.log('Widget data updated successfully:', widgetData);
      } catch (error) {
        console.error('Failed to update widget:', error);
      }
    };

    if (cards.length > 0) {
      updateWidget();
    }
  }, [cards]);

  const reloadWidget = async () => {
    if (Platform.OS !== 'ios') return;

    try {
      // Calculate total available credit and other metrics
      const totalAvailableCredit = cards.reduce((total, card) => total + card.availableCredit, 0);
      const totalCreditLimit = cards.reduce((total, card) => total + (card.availableCredit + card.balance), 0);
      const totalCurrentBalance = cards.reduce((total, card) => total + card.balance, 0);
      
      // Find the next payment date
      const nextPayment = cards
        .map(card => ({
          date: new Date(),
          cardName: card.type,
        }))
        .sort((a, b) => a.date.getTime() - b.date.getTime())[0];

      // Calculate billing cycle progress (mock calculation)
      const progress = totalCreditLimit > 0 ? totalCurrentBalance / totalCreditLimit : 0;

      const widgetData = {
        availableCredit: totalAvailableCredit,
        nextPaymentDate: nextPayment ? nextPayment.date.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric' 
        }) : 'N/A',
        progress: Math.min(progress, 1), // Cap at 100%
        creditLimit: totalCreditLimit,
        currentBalance: totalCurrentBalance,
      };

      console.log('reloadWidget: About to update widget with data:', widgetData);
      await widgetService.updateWidgetData(widgetData);
      console.log('reloadWidget: About to reload widget');
      await widgetService.reloadWidget();
      console.log('reloadWidget: Widget reloaded successfully');
    } catch (error) {
      console.error('Failed to reload widget:', error);
    }
  };

  const getWidgetData = async () => {
    if (Platform.OS !== 'ios') return null;

    try {
      return await widgetService.getWidgetData();
    } catch (error) {
      console.error('Failed to get widget data:', error);
      return null;
    }
  };

  return {
    reloadWidget,
    getWidgetData,
  };
};
