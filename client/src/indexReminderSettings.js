import React from 'react';
import ReactDOM from 'react-dom/client';
import ReminderSettingsApp from './components/ReminderSettingsApp';
import './components/ReminderSettingsApp.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ReminderSettingsApp />
  </React.StrictMode>
);
