import React, { useState } from 'react';
import ReminderSettings from './ReminderSettings';
import './ReminderSettingsApp.css';

const ReminderSettingsApp = () => {
  const [showSettings, setShowSettings] = useState(false);
  const [currentSettings, setCurrentSettings] = useState(null);

  const handleSaveSettings = (settings) => {
    setCurrentSettings(settings);
    console.log('Reminder settings saved:', settings);
    // Here you would typically send the settings to your backend
    // or save them to a global state management system
  };

  return (
    <div className="reminder-settings-app">
      <div className="app-header">
        <h1>⏰ Todo Reminder Settings</h1>
        <p>Configure your reminder preferences with sound notifications</p>
      </div>

      <div className="app-content">
        <div className="settings-card">
          <div className="card-header">
            <h2>🎵 Sound-Enabled Reminders</h2>
            <p>Customize how you want to be reminded of your todos</p>
          </div>

          <div className="card-body">
            <div className="features-grid">
              <div className="feature-item">
                <div className="feature-icon">🔊</div>
                <div className="feature-text">
                  <h4>Sound Notifications</h4>
                  <p>Choose from 4 different sound types</p>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">🔇</div>
                <div className="feature-text">
                  <h4>Volume Control</h4>
                  <p>Adjust volume from 0-100%</p>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">📳</div>
                <div className="feature-text">
                  <h4>Vibration</h4>
                  <p>Mobile vibration support</p>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">🌙</div>
                <div className="feature-text">
                  <h4>Quiet Hours</h4>
                  <p>Set times to disable notifications</p>
                </div>
              </div>
            </div>

            <div className="action-buttons">
              <button
                className="primary-button"
                onClick={() => setShowSettings(true)}
              >
                ⚙️ Open Reminder Settings
              </button>

              <button
                className="secondary-button"
                onClick={() => window.open('/reminder-settings.html', '_blank')}
              >
                🔗 Open Standalone Page
              </button>
            </div>

            {currentSettings && (
              <div className="current-settings">
                <h3>Current Settings:</h3>
                <div className="settings-summary">
                  <p><strong>Sound:</strong> {currentSettings.soundEnabled ? 'Enabled' : 'Disabled'}</p>
                  {currentSettings.soundEnabled && (
                    <>
                      <p><strong>Sound Type:</strong> {currentSettings.soundType}</p>
                      <p><strong>Volume:</strong> {currentSettings.soundVolume}%</p>
                    </>
                  )}
                  <p><strong>Vibration:</strong> {currentSettings.vibrationEnabled ? 'Enabled' : 'Disabled'}</p>
                  <p><strong>Default Time:</strong> {currentSettings.defaultReminderTime} minutes before</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ReminderSettings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onSave={handleSaveSettings}
      />
    </div>
  );
};

export default ReminderSettingsApp;
