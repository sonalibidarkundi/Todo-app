import React, { useState, useEffect } from 'react';
import notificationService from '../services/notificationService';
import './NotificationPreferences.css';

const NotificationPreferences = ({ isOpen, onClose }) => {
  const [preferences, setPreferences] = useState({
    pushNotifications: true,
    reminderMinutes: 15,
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '08:00'
    },
    soundEnabled: true,
    soundType: 'bell',
    soundVolume: 70,
    vibrationEnabled: true
  });

  const [sounds, setSounds] = useState([]);
  const [testStatus, setTestStatus] = useState('');

  const [permission, setPermission] = useState(Notification.permission);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkSubscriptionStatus();
  }, []);

  const checkSubscriptionStatus = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      setIsSubscribed(!!subscription);
    } catch (error) {
      console.error('Error checking subscription status:', error);
    }
  };

  const handlePermissionRequest = async () => {
    setLoading(true);
    try {
      await notificationService.requestPermission();
      setPermission(Notification.permission);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      await notificationService.subscribeToPush();
      setIsSubscribed(true);
    } catch (error) {
      alert('Failed to subscribe to notifications: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    setLoading(true);
    try {
      await notificationService.unsubscribeFromPush();
      setIsSubscribed(false);
    } catch (error) {
      alert('Failed to unsubscribe from notifications: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const updatePreferences = async (newPreferences) => {
    setPreferences(newPreferences);
    // Send to backend
    try {
      await fetch('http://localhost:5000/api/notification-preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newPreferences)
      });
    } catch (error) {
      console.error('Error updating preferences:', error);
    }
  };

  const handleSoundTest = () => {
    if (!preferences.soundEnabled) {
      setTestStatus('Sound notifications are disabled');
      return;
    }

    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      // Different frequencies for different sound types
      const frequencies = {
        bell: 800,
        chime: 600,
        digital: 1000,
        gentle: 400
      };

      oscillator.frequency.setValueAtTime(frequencies[preferences.soundType] || 800, audioContext.currentTime);
      oscillator.type = 'sine';

      const volume = preferences.soundVolume / 100;
      gainNode.gain.setValueAtTime(volume * 0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.8);

      setTestStatus(`✅ Sound test successful! Played ${preferences.soundType} tone at ${preferences.soundVolume}% volume`);
    } catch (error) {
      setTestStatus(`❌ Error: ${error.message}`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="notification-preferences-modal">
      <div className="modal-backdrop" onClick={onClose} />
      <div className="modal-content">
        <div className="modal-header">
          <h2>🔔 Notification Preferences</h2>
          <button onClick={onClose} className="close-button">
            ✕
          </button>
        </div>

        <div className="modal-body">
          {/* Permission Status */}
          <div className="preference-section">
            <h3>Notification Permission</h3>
            <div className="permission-status">
              <span className={`status-badge ${permission.toLowerCase()}`}>
                {permission}
              </span>
              {permission === 'default' && (
                <button
                  onClick={handlePermissionRequest}
                  disabled={loading}
                  className="primary-button"
                >
                  {loading ? 'Requesting...' : 'Enable Notifications'}
                </button>
              )}
            </div>
          </div>

          {/* Push Subscription */}
          {permission === 'granted' && (
            <div className="preference-section">
              <h3>Push Notifications</h3>
              <div className="subscription-status">
                <span className={`status-badge ${isSubscribed ? 'subscribed' : 'unsubscribed'}`}>
                  {isSubscribed ? 'Subscribed' : 'Not Subscribed'}
                </span>
                {isSubscribed ? (
                  <button
                    onClick={handleUnsubscribe}
                    disabled={loading}
                    className="danger-button"
                  >
                    {loading ? 'Unsubscribing...' : 'Unsubscribe'}
                  </button>
                ) : (
                  <button
                    onClick={handleSubscribe}
                    disabled={loading}
                    className="primary-button"
                  >
                    {loading ? 'Subscribing...' : 'Subscribe'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Preferences */}
          <div className="preference-section">
            <h3>Reminder Settings</h3>

            <div className="preference-group">
              <label className="preference-item">
                <input
                  type="checkbox"
                  checked={preferences.pushNotifications}
                  onChange={(e) => updatePreferences({
                    ...preferences,
                    pushNotifications: e.target.checked
                  })}
                />
                <span>Enable Push Notifications</span>
              </label>
            </div>

            <div className="preference-group">
              <label className="preference-item">
                <span>Reminder Time:</span>
                <select
                  value={preferences.reminderMinutes}
                  onChange={(e) => updatePreferences({
                    ...preferences,
                    reminderMinutes: parseInt(e.target.value)
                  })}
                  className="preference-select"
                >
                  <option value={5}>5 minutes before</option>
                  <option value={15}>15 minutes before</option>
                  <option value={30}>30 minutes before</option>
                  <option value={60}>1 hour before</option>
                  <option value={120}>2 hours before</option>
                  <option value={1440}>1 day before</option>
                </select>
              </label>
            </div>

            <div className="preference-group">
              <label className="preference-item">
                <input
                  type="checkbox"
                  checked={preferences.soundEnabled}
                  onChange={(e) => updatePreferences({
                    ...preferences,
                    soundEnabled: e.target.checked
                  })}
                />
                <span>Sound Notifications</span>
              </label>
            </div>

            {preferences.soundEnabled && (
              <>
                <div className="preference-group">
                  <label className="preference-item">
                    <span>Ringtone:</span>
                    <select
                      value={preferences.soundType}
                      onChange={(e) => updatePreferences({
                        ...preferences,
                        soundType: e.target.value
                      })}
                      className="preference-select"
                    >
                      <option value="bell">🔔 Classic Bell</option>
                      <option value="chime">🔔 Gentle Chime</option>
                      <option value="digital">📱 Digital Beep</option>
                      <option value="gentle">🎵 Soft Tone</option>
                    </select>
                  </label>
                </div>

                <div className="preference-group">
                  <label className="preference-item">
                    <span>Volume: {preferences.soundVolume}%</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={preferences.soundVolume}
                      onChange={(e) => updatePreferences({
                        ...preferences,
                        soundVolume: parseInt(e.target.value)
                      })}
                      className="volume-slider"
                    />
                  </label>
                </div>

                <div className="preference-group">
                  <button
                    onClick={handleSoundTest}
                    className="test-sound-button"
                  >
                    🔊 Test Ringtone
                  </button>
                </div>

                {testStatus && (
                  <div className={`test-status ${testStatus.includes('✅') ? 'success' : 'error'}`}>
                    {testStatus}
                  </div>
                )}
              </>
            )}

            <div className="preference-group">
              <label className="preference-item">
                <input
                  type="checkbox"
                  checked={preferences.vibrationEnabled}
                  onChange={(e) => updatePreferences({
                    ...preferences,
                    vibrationEnabled: e.target.checked
                  })}
                />
                <span>Vibration (Mobile)</span>
              </label>
            </div>

            <div className="preference-group">
              <label className="preference-item">
                <input
                  type="checkbox"
                  checked={preferences.quietHours.enabled}
                  onChange={(e) => updatePreferences({
                    ...preferences,
                    quietHours: {
                      ...preferences.quietHours,
                      enabled: e.target.checked
                    }
                  })}
                />
                <span>Enable Quiet Hours</span>
              </label>

              {preferences.quietHours.enabled && (
                <div className="quiet-hours-settings">
                  <label>
                    Start Time:
                    <input
                      type="time"
                      value={preferences.quietHours.start}
                      onChange={(e) => updatePreferences({
                        ...preferences,
                        quietHours: {
                          ...preferences.quietHours,
                          start: e.target.value
                        }
                      })}
                    />
                  </label>
                  <label>
                    End Time:
                    <input
                      type="time"
                      value={preferences.quietHours.end}
                      onChange={(e) => updatePreferences({
                        ...preferences,
                        quietHours: {
                          ...preferences.quietHours,
                          end: e.target.value
                        }
                      })}
                    />
                  </label>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationPreferences;
