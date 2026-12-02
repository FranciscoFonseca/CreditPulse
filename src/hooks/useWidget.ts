import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import WidgetService from '../services/widgetService';

/**
 * Pushes card, payment and transaction totals to the iOS widget whenever
 * they change. On Android this is a no-op (WidgetService checks the platform).
 */
export const useWidget = () => {
  const cards = useStore((state) => state.cards);
  const payments = useStore((state) => state.payments);
  const transactions = useStore((state) => state.transactions);

  useEffect(() => {
    WidgetService.syncDataToWidget({ cards, payments, transactions });
  }, [cards, payments, transactions]);

  return { reloadWidget: () => WidgetService.reloadWidget() };
};
