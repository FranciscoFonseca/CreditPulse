import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import { notificationService } from '../services/notificationService';

export const useNotifications = () => {
  const { creditCards, user } = useStore();

  useEffect(() => {
    // Initialize notification service
    notificationService.initialize();
  }, []);

  useEffect(() => {
    if (!user?.notificationSettings) return;

    // Cancel all existing notifications
    notificationService.cancelAllNotifications();

    // Schedule new notifications based on user preferences
    creditCards.forEach((card) => {
      if (user.notificationSettings.paymentReminders) {
        notificationService.schedulePaymentReminder(card);
      }

      if (user.notificationSettings.lowBalance) {
        notificationService.scheduleLowBalanceAlert(card);
      }

      if (user.notificationSettings.paymentDue) {
        notificationService.schedulePaymentDueAlert(card);
      }
    });
  }, [creditCards, user?.notificationSettings]);

  const requestPermissions = async () => {
    try {
      const permissions = await notificationService.requestPermissions();
      return permissions;
    } catch (error) {
      console.error('Failed to request notification permissions:', error);
      return null;
    }
  };

  const checkPermissions = async () => {
    try {
      const permissions = await notificationService.checkPermissions();
      return permissions;
    } catch (error) {
      console.error('Failed to check notification permissions:', error);
      return null;
    }
  };

  const getScheduledNotifications = async () => {
    try {
      const notifications = await notificationService.getScheduledNotifications();
      return notifications;
    } catch (error) {
      console.error('Failed to get scheduled notifications:', error);
      return [];
    }
  };

  return {
    requestPermissions,
    checkPermissions,
    getScheduledNotifications,
  };
};
