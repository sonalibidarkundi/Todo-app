import React, { useState, useEffect } from 'react';
import './ReminderSettings.css';

const ReminderSettings = ({ isOpen, onClose, onSave }) => {
  const [reminderSettings, setReminderSettings] = useState({
    enabled: true,
    defaultReminderTime: 15, // minutes before
    soundEnabled: true,
    soundType: 'bell',
    soundVolume: 70,
    vibrationEnabled: true,
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '08:00'
    },
    repeatOptions: {
      daily: false,
      weekly: false,
      monthly: false
    }
  });

  const [testStatus, setTestStatus] = useState('');

  useEffect(() => {
    // Load saved settings from localStorage
    const saved = localStorage.getItem('reminderSettings');
    if (saved) {
      setReminderSettings(JSON.parse(saved));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('reminderSettings', JSON.stringify(reminderSettings));
    if (onSave) onSave(reminderSettings);
    onClose();
  };

  const handleSoundTest = () => {
    if (!reminderSettings.soundEnabled) {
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

      oscillator.frequency.setValueAtTime(frequencies[reminderSettings.soundType] || 800, audioContext.currentTime);
      oscillator.type = 'sine';

      const volume = reminderSettings.soundVolume / 100;
      gainNode.gain.setValueAtTime(volume * 0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.8);

      setTestStatus(`✅ Sound test successful! Played ${reminderSettings.soundType} tone at ${reminderSettings.soundVolume}% volume`);
    } catch (error) {
      setTestStatus(`❌ Error: ${error.message}`);
    }
  };

  const updateSetting = (key, value) => {
    setReminderSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const updateNestedSetting = (parentKey, key, value) => {
    setReminderSettings(prev => ({
      ...prev,
      [parentKey]: {
        ...prev[parentKey],
        [key]: value
      }
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="reminder-settings-modal">
      <div className="modal-backdrop" onClick={onClose} />
      <div className="modal-content">
        <div className="modal-header">
          <h2>⏰ Reminder Settings</h2>
          <button onClick={onClose} className="close-button">✕</button>
        </div>

        <div className="modal-body">
          {/* Basic Settings */}
          <div className="settings-section">
            <h3>📅 General Settings</h3>

            <div className="setting-group">
              <label className="setting-item">
                <input
                  type="checkbox"
                  checked={reminderSettings.enabled}
                  onChange={(e) => updateSetting('enabled', e.target.checked)}
                />
                <span>Enable Reminders</span>
              </label>
            </div>

            <div className="setting-group">
              <label className="setting-item">
                <span>Default Reminder Time:</span>
                <select
                  value={reminderSettings.defaultReminderTime}
                  onChange={(e) => updateSetting('defaultReminderTime', parseInt(e.target.value))}
                  className="setting-select"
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
          </div>

          {/* Sound Settings */}
          <div className="settings-section">
            <h3>🔊 Sound Settings</h3>

            <div className="setting-group">
              <label className="setting-item">
                <input
                  type="checkbox"
                  checked={reminderSettings.soundEnabled}
                  onChange={(e) => updateSetting('soundEnabled', e.target.checked)}
                />
                <span>Enable Sound Notifications</span>
              </label>
            </div>

            {reminderSettings.soundEnabled && (
              <>
                <div className="setting-group">
                  <label className="setting-item">
                    <span>Sound Type:</span>
                    <select
                      value={reminderSettings.soundType}
                      onChange={(e) => updateSetting('soundType', e.target.value)}
                      className="setting-select"
                    >
                      <option value="bell">🔔 Bell</option>
                      <option value="chime">🔔 Chime</option>
                      <option value="digital">📱 Digital</option>
                      <option value="gentle">🎵 Gentle</option>
                    </select>
                  </label>
                </div>

                <div className="setting-group">
                  <label className="setting-item">
                    <span>Volume: {reminderSettings.soundVolume}%</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={reminderSettings.soundVolume}
                      onChange={(e) => updateSetting('soundVolume', parseInt(e.target.value))}
                      className="volume-slider"
                    />
                  </label>
                </div>

                <div className="setting-group">
                  <button
                    onClick={handleSoundTest}
                    className="test-sound-button"
                  >
                    🔊 Test Sound
                  </button>
                </div>

                {testStatus && (
                  <div className={`test-status ${testStatus.includes('✅') ? 'success' : 'error'}`}>
                    {testStatus}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Vibration Settings */}
          <div className="settings-section">
            <h3>📳 Vibration Settings</h3>

            <div className="setting-group">
              <label className="setting-item">
                <input
                  type="checkbox"
                  checked={reminderSettings.vibrationEnabled}
                  onChange={(e) => updateSetting('vibrationEnabled', e.target.checked)}
                />
                <span>Enable Vibration (Mobile)</span>
              </label>
            </div>
          </div>

          {/* Quiet Hours */}
          <div className="settings-section">
            <h3>🌙 Quiet Hours</h3>

            <div className="setting-group">
              <label className="setting-item">
                <input
                  type="checkbox"
                  checked={reminderSettings.quietHours.enabled}
                  onChange={(e) => updateNestedSetting('quietHours', 'enabled', e.target.checked)}
                />
                <span>Enable Quiet Hours</span>
              </label>
            </div>

            {reminderSettings.quietHours.enabled && (
              <div className="quiet-hours-settings">
                <div className="setting-group">
                  <label>
                    Start Time:
                    <input
                      type="time"
                      value={reminderSettings.quietHours.start}
                      onChange={(e) => updateNestedSetting('quietHours', 'start', e.target.value)}
                    />
                  </label>
                </div>
                <div className="setting-group">
                  <label>
                    End Time:
                    <input
                      type="time"
                      value={reminderSettings.quietHours.end}
                      onChange={(e) => updateNestedSetting('quietHours', 'end', e.target.value)}
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Repeat Options */}
          <div className="settings-section">
            <h3>🔄 Repeat Options</h3>

            <div className="setting-group">
              <label className="setting-item">
                <input
                  type="checkbox"
                  checked={reminderSettings.repeatOptions.daily}
                  onChange={(e) => updateNestedSetting('repeatOptions', 'daily', e.target.checked)}
                />
                <span>Daily Reminders</span>
              </label>
            </div>

            <div className="setting-group">
              <label className="setting-item">
                <input
                  type="checkbox"
                  checked={reminderSettings.repeatOptions.weekly}
                  onChange={(e) => updateNestedSetting('repeatOptions', 'weekly', e.target.checked)}
                />
                <span>Weekly Reminders</span>
              </label>
            </div>

            <div className="setting-group">
              <label className="setting-item">
                <input
                  type="checkbox"
                  checked={reminderSettings.repeatOptions.monthly}
                  onChange={(e) => updateNestedSetting('repeatOptions', 'monthly', e.target.checked)}
                />
                <span>Monthly Reminders</span>
              </label>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="cancel-button">
            Cancel
          </button>
          <button onClick={handleSave} className="save-button">
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReminderSettings;
