import webpush from 'web-push';
import cron from 'node-cron';
import Todo from './Todo.js';
import NotificationPreferences from './NotificationPreferences.js';

// Configure web-push with VAPID keys
// In production, these should be stored as environment variables
const vapidKeys = {
  publicKey: process.env.VAPID_PUBLIC_KEY || 'BLp2p-ZGSpFOyIquWs44AxjziCZePxE2Vu2uqVx78J31_CXSmZiKmFDPSY9TNOybw2RgV201PS-B_o27WQdznQU',
  privateKey: process.env.VAPID_PRIVATE_KEY || 'rRMF0Q05gMC5SBnO25i9WGmJWkDKhMk9Je_KXQG6f84'
};

webpush.setVapidDetails(
  'mailto:admin@todoapp.com',
  vapidKeys.publicKey,
  vapidKeys.privateKey
);

class NotificationService {
  constructor(io) {
    this.io = io;
    this.subscriptions = new Map(); // Store push subscriptions by user ID
    this.scheduledJobs = new Map(); // Store cron jobs by todo ID
  }

  // Store push subscription for a user
  async storeSubscription(userId, subscription) {
    this.subscriptions.set(userId, subscription);
    console.log(`Stored push subscription for user: ${userId}`);
  }

  // Remove push subscription for a user
  async removeSubscription(userId) {
    this.subscriptions.delete(userId);
    console.log(`Removed push subscription for user: ${userId}`);
  }

  // Send push notification to a user
  async sendPushNotification(userId, payload) {
    const subscription = this.subscriptions.get(userId);

    if (!subscription) {
      console.log(`No push subscription found for user: ${userId}`);
      return;
    }

    try {
      await webpush.sendNotification(subscription, JSON.stringify(payload));
      console.log(`Push notification sent to user: ${userId}`);
    } catch (error) {
      console.error('Error sending push notification:', error);

      // If subscription is no longer valid, remove it
      if (error.statusCode === 410 || error.statusCode === 404) {
        this.subscriptions.delete(userId);
      }
    }
  }

  // Schedule reminder for a todo
  async scheduleReminder(todo) {
    // Cancel existing job if any
    this.cancelReminder(todo.id);

    if (!todo.reminderEnabled || !todo.reminderTime) {
      return;
    }

    const reminderTime = new Date(todo.reminderTime);
    const now = new Date();

    // Don't schedule reminders for past dates
    if (reminderTime <= now) {
      console.log(`Reminder time is in the past for todo ${todo.id}`);
      return;
    }

    // Calculate when to send the reminder (reminderMinutes before the reminderTime)
    const reminderMinutes = todo.notificationPreferences?.reminderMinutes || 15;
    const notificationTime = new Date(reminderTime.getTime() - (reminderMinutes * 60 * 1000));

    // If notification time is in the past, send immediately
    if (notificationTime <= now) {
      this.sendReminderNotification(todo);
      return;
    }

    // Schedule the notification
    const cronExpression = this.getCronExpression(notificationTime);
    const job = cron.schedule(cronExpression, () => {
      this.sendReminderNotification(todo);
    }, {
      scheduled: false // Don't start immediately
    });

    // Store the job
    this.scheduledJobs.set(todo.id, job);

    // Start the job
    job.start();

    console.log(`Scheduled reminder for todo ${todo.id} at ${notificationTime.toISOString()}`);
  }

  // Cancel scheduled reminder for a todo
  async cancelReminder(todoId) {
    const job = this.scheduledJobs.get(todoId);
    if (job) {
      try {
        job.stop();
        // Try to destroy the job if the method exists
        if (typeof job.destroy === 'function') {
          job.destroy();
        }
        this.scheduledJobs.delete(todoId);
        console.log(`Cancelled reminder for todo ${todoId}`);
      } catch (error) {
        console.log(`Error cancelling reminder for todo ${todoId}:`, error.message);
        // Still remove from map even if destroy fails
        this.scheduledJobs.delete(todoId);
      }
    }
  }

  // Send reminder notification
  async sendReminderNotification(todo) {
    const payload = {
      title: 'Todo Reminder',
      body: `Don't forget: ${todo.text}`,
      icon: '/icon-192x192.png',
      badge: '/badge-72x72.png',
      data: {
        todoId: todo.id,
        type: 'reminder'
      },
      actions: [
        {
          action: 'view',
          title: 'View Todo'
        },
        {
          action: 'complete',
          title: 'Mark Complete'
        }
      ]
    };

    // Send to all subscribed users (for now, using default user)
    await this.sendPushNotification('default-user', payload);

    // Emit notification to connected clients
    this.io.emit('notification', {
      type: 'reminder',
      todoId: todo.id,
      todoText: todo.text,
      timestamp: new Date().toISOString()
    });
  }

  // Get cron expression from date
  getCronExpression(date) {
    const minute = date.getMinutes();
    const hour = date.getHours();
    const day = date.getDate();
    const month = date.getMonth() + 1; // Month is 0-indexed

    // Use * for day of week to avoid conflicts with day of month
    // This ensures the cron runs on the specific day/month combination
    return `${minute} ${hour} ${day} ${month} *`;
  }

  // Initialize notification system
  async initialize() {
    console.log('Initializing notification service...');

    // Load existing todos with reminders
    try {
      const todosWithReminders = await Todo.find({
        reminderEnabled: true,
        reminderTime: { $exists: true, $ne: null }
      });

      console.log(`Found ${todosWithReminders.length} todos with reminders`);

      for (const todo of todosWithReminders) {
        await this.scheduleReminder(todo);
      }
    } catch (error) {
      console.error('Error loading existing reminders:', error);
    }
  }

  // Get notification preferences for a user
  async getNotificationPreferences(userId = 'default-user') {
    try {
      let preferences = await NotificationPreferences.findOne({ userId });

      if (!preferences) {
        // Create default preferences
        preferences = new NotificationPreferences({ userId });
        await preferences.save();
      }

      return preferences;
    } catch (error) {
      console.error('Error getting notification preferences:', error);
      return null;
    }
  }

  // Update notification preferences for a user
  async updateNotificationPreferences(userId, preferences) {
    try {
      const updatedPreferences = await NotificationPreferences.findOneAndUpdate(
        { userId },
        preferences,
        { new: true, upsert: true }
      );

      console.log(`Updated notification preferences for user: ${userId}`);
      return updatedPreferences;
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      return null;
    }
  }
}

export default NotificationService;
