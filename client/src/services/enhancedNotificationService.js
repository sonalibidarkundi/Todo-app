import soundService from './soundService.js';

class EnhancedNotificationService {
  constructor() {
    this.vapidPublicKey = 'BLp2p-ZGSpFOyIquWs44AxjziCZePxE2Vu2uqVx78J31_CXSmZiKmFDPSY9TNOybw2RgV201PS-B_o27WQdznQU';
  }

  // Request notification permission
  async requestPermission() {
    if (!('Notification' in window)) {
      throw new Error('This browser does not support notifications');
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      throw new Error('Notifications are blocked. Please enable them in browser settings.');
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  // Subscribe to push notifications
  async subscribeToPush() {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(this.vapidPublicKey)
      });

      // Send subscription to backend
      await fetch('http://localhost:5000/api/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subscription)
      });

      return subscription;
    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      throw error;
    }
  }

  // Unsubscribe from push notifications
  async unsubscribeFromPush() {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (subscription) {
        await subscription.unsubscribe();
        await fetch('http://localhost:5000/api/unsubscribe', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ endpoint: subscription.endpoint })
        });
      }
    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error);
      throw error;
    }
  }

  // Utility function to convert VAPID key
  urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  // Show browser notification
  showNotification(title, options = {}) {
    if (Notification.permission === 'granted') {
      new Notification(title, {
        icon: '/icon-192x192.png',
        badge: '/badge-72x72.png',
        ...options
      });
    }
  }

  // Enhanced notification with sound
  async showNotificationWithSound(title, options = {}, soundOptions = {}) {
    if (Notification.permission === 'granted') {
      // Play sound notification
      const soundId = soundOptions.soundId || null;
      const volume = soundOptions.volume !== undefined ? soundOptions.volume : null;

      try {
        await soundService.playSound(soundId, volume);
      } catch (error) {
        console.warn('Could not play notification sound:', error);
      }

      new Notification(title, {
        icon: '/icon-192x192.png',
        badge: '/badge-72x72.png',
        ...options
      });
    }
  }

  // Show reminder notification with sound
  async showReminderNotification(todoText, soundOptions = {}) {
    const soundId = soundOptions.soundId || 'bell';
    const volume = soundOptions.volume !== undefined ? soundOptions.volume : 0.7;

    await this.showNotificationWithSound(
      'Todo Reminder',
      {
        body: `Don't forget: ${todoText}`,
        tag: 'todo-reminder',
        requireInteraction: true,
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
      },
      { soundId, volume }
    );
  }

  // Check if notifications are supported
  isSupported() {
    return 'Notification' in window && 'serviceWorker' in navigator;
  }

  // Get current permission status
  getPermissionStatus() {
    return Notification.permission;
  }

  // Sound service methods
  setSoundEnabled(enabled) {
    soundService.setSoundEnabled(enabled);
  }

  setSound(soundId) {
    soundService.setSound(soundId);
  }

  setVolume(volume) {
    soundService.setVolume(volume);
  }

  async previewSound(soundId) {
    await soundService.previewSound(soundId);
  }

  getAvailableSounds() {
    return soundService.getAvailableSounds();
  }

  getCurrentSoundSettings() {
    return soundService.getCurrentSettings();
  }

  async loadSoundSettings(settings) {
    await soundService.loadSettings(settings);
  }
}

export default new EnhancedNotificationService();
