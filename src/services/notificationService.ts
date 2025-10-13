import notifee, { AndroidImportance, AndroidVisibility } from '@notifee/react-native';
import { Platform } from 'react-native';
import { Payment } from '../store/useStore';

export class NotificationService {
  static async requestPermissions(): Promise<boolean> {
    try {
      const settings = await notifee.requestPermission();
      return settings.authorizationStatus === 1; // AUTHORIZED
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      return false;
    }
  }

  static async createChannel(): Promise<void> {
    if (Platform.OS === 'android') {
      await notifee.createChannel({
        id: 'creditpulse-payments',
        name: 'Payment Reminders',
        importance: AndroidImportance.HIGH,
        visibility: AndroidVisibility.PUBLIC,
        sound: 'default',
      });
    }
  }

  static async schedulePaymentReminder(payment: Payment): Promise<void> {
    try {
      // Schedule reminder 24 hours before due date
      const dueDate = new Date(payment.dueDate);
      const reminderDate = new Date(dueDate.getTime() - 24 * 60 * 60 * 1000);
      
      // Don't schedule if the reminder time has already passed
      if (reminderDate <= new Date()) {
        return;
      }

      await notifee.createTriggerNotification(
        {
          title: 'Payment Due Tomorrow',
          body: `Your payment of $${payment.amount} is due tomorrow`,
          data: {
            paymentId: payment.id,
            type: 'payment_reminder',
          },
          android: {
            channelId: 'creditpulse-payments',
            importance: AndroidImportance.HIGH,
            visibility: AndroidVisibility.PUBLIC,
            smallIcon: 'ic_launcher',
            pressAction: {
              id: 'default',
            },
          },
        },
        {
          type: 1, // TIMESTAMP
          timestamp: reminderDate.getTime(),
        }
      );
    } catch (error) {
      console.error('Error scheduling payment reminder:', error);
    }
  }

  static async schedulePaymentOverdue(payment: Payment): Promise<void> {
    try {
      const dueDate = new Date(payment.dueDate);
      
      // Schedule overdue notification 1 hour after due date
      const overdueDate = new Date(dueDate.getTime() + 60 * 60 * 1000);
      
      // Don't schedule if the overdue time has already passed
      if (overdueDate <= new Date()) {
        return;
      }

      await notifee.createTriggerNotification(
        {
          title: 'Payment Overdue',
          body: `Your payment of $${payment.amount} is now overdue`,
          data: {
            paymentId: payment.id,
            type: 'payment_overdue',
          },
          android: {
            channelId: 'creditpulse-payments',
            importance: AndroidImportance.HIGH,
            visibility: AndroidVisibility.PUBLIC,
            smallIcon: 'ic_launcher',
            pressAction: {
              id: 'default',
            },
          },
        },
        {
          type: 1, // TIMESTAMP
          timestamp: overdueDate.getTime(),
        }
      );
    } catch (error) {
      console.error('Error scheduling overdue notification:', error);
    }
  }

  static async cancelPaymentNotifications(paymentId: string): Promise<void> {
    try {
      const notifications = await notifee.getTriggerNotifications();
      const paymentNotifications = notifications.filter(
        notification => notification.notification.data?.paymentId === paymentId
      );
      
      for (const notification of paymentNotifications) {
        await notifee.cancelTriggerNotification(notification.notification.id);
      }
    } catch (error) {
      console.error('Error canceling payment notifications:', error);
    }
  }

  static async showImmediateNotification(title: string, body: string): Promise<void> {
    try {
      await notifee.displayNotification({
        title,
        body,
        android: {
          channelId: 'creditpulse-payments',
          importance: AndroidImportance.HIGH,
          visibility: AndroidVisibility.PUBLIC,
          smallIcon: 'ic_launcher',
          pressAction: {
            id: 'default',
          },
        },
      });
    } catch (error) {
      console.error('Error showing immediate notification:', error);
    }
  }

  static async getScheduledNotifications(): Promise<any[]> {
    try {
      const notifications = await notifee.getTriggerNotifications();
      return notifications;
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }

  static async cancelAllNotifications(): Promise<void> {
    try {
      await notifee.cancelAllNotifications();
    } catch (error) {
      console.error('Error canceling all notifications:', error);
    }
  }

  static async initialize(): Promise<void> {
    try {
      // Request permissions
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        console.warn('Notification permissions not granted');
        return;
      }

      // Create notification channel
      await this.createChannel();

      console.log('Notification service initialized successfully');
    } catch (error) {
      console.error('Error initializing notification service:', error);
    }
  }
}

export default NotificationService;