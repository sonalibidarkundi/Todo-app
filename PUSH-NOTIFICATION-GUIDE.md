# Push Notifications Implementation Guide

## Overview
Your Todo application already has a complete backend notification system implemented. This guide will help you implement the frontend components to enable push notifications for mobile and desktop devices.

## Current Status ✅
- **Backend**: Fully implemented with web-push, cron scheduling, and Socket.IO integration
- **Frontend**: Missing notification UI and service integration
- **Database**: Todo and NotificationPreferences models ready

## Implementation Plan

### Phase 1: Frontend Notification Service

Create `client/src/services/notificationService.js`:

```javascript
class NotificationService {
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
}

export default new NotificationService();
```

### Phase 2: Service Worker

Create `public/sw.js`:

```javascript
self.addEventListener('push', function(event) {
  if (event.data) {
    const data = event.data.json();
    const options = {
      body: data.body,
      icon: data.icon || '/icon-192x192.png',
      badge: data.badge || '/badge-72x72.png',
      data: data.data,
      actions: data.actions || []
    };

    event.waitUntil(
      self.registration.showNotification(data.title, options)
    );
  }
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();

  if (event.action === 'view') {
    // Handle view action
    event.waitUntil(
      clients.openWindow('/')
    );
  } else if (event.action === 'complete') {
    // Handle complete action
    event.waitUntil(
      clients.openWindow('/')
    );
  } else {
    // Handle default click
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});
```

### Phase 3: Notification Preferences Component

Create `client/src/components/NotificationPreferences.jsx`:

```jsx
import React, { useState, useEffect } from 'react';
import notificationService from '../services/notificationService';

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
    vibrationEnabled: true
  });

  const [permission, setPermission] = useState(Notification.permission);
  const [isSubscribed, setIsSubscribed] = useState(false);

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
    try {
      await notificationService.requestPermission();
      setPermission(Notification.permission);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleSubscribe = async () => {
    try {
      await notificationService.subscribeToPush();
      setIsSubscribed(true);
    } catch (error) {
      alert('Failed to subscribe to notifications: ' + error.message);
    }
  };

  const handleUnsubscribe = async () => {
    try {
      await notificationService.unsubscribeFromPush();
      setIsSubscribed(false);
    } catch (error) {
      alert('Failed to unsubscribe from notifications: ' + error.message);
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

  if (!isOpen) return null;

  return (
    <div className="notification-preferences-modal">
      <div className="modal-content">
        <h2>Notification Preferences</h2>

        {/* Permission Status */}
        <div className="permission-section">
          <h3>Notification Permission</h3>
          <p>Status: <strong>{permission}</strong></p>
          {permission === 'default' && (
            <button onClick={handlePermissionRequest}>
              Enable Notifications
            </button>
          )}
        </div>

        {/* Push Subscription */}
        {permission === 'granted' && (
          <div className="subscription-section">
            <h3>Push Notifications</h3>
            {isSubscribed ? (
              <button onClick={handleUnsubscribe} className="danger">
                Unsubscribe
              </button>
            ) : (
              <button onClick={handleSubscribe}>
                Subscribe to Push Notifications
              </button>
            )}
          </div>
        )}

        {/* Preferences */}
        <div className="preferences-section">
          <h3>Reminder Settings</h3>

          <label>
            <input
              type="checkbox"
              checked={preferences.pushNotifications}
              onChange={(e) => updatePreferences({
                ...preferences,
                pushNotifications: e.target.checked
              })}
            />
            Enable Push Notifications
          </label>

          <label>
            Reminder Time:
            <select
              value={preferences.reminderMinutes}
              onChange={(e) => updatePreferences({
                ...preferences,
                reminderMinutes: parseInt(e.target.value)
              })}
            >
              <option value={5}>5 minutes before</option>
              <option value={15}>15 minutes before</option>
              <option value={30}>30 minutes before</option>
              <option value={60}>1 hour before</option>
              <option value={120}>2 hours before</option>
              <option value={1440}>1 day before</option>
            </select>
          </label>

          <label>
            <input
              type="checkbox"
              checked={preferences.soundEnabled}
              onChange={(e) => updatePreferences({
                ...preferences,
                soundEnabled: e.target.checked
              })}
            />
            Sound Notifications
          </label>

          <label>
            <input
              type="checkbox"
              checked={preferences.vibrationEnabled}
              onChange={(e) => updatePreferences({
                ...preferences,
                vibrationEnabled: e.target.checked
              })}
            />
            Vibration (Mobile)
          </label>
        </div>

        <button onClick={onClose} className="close-button">
          Close
        </button>
      </div>
    </div>
  );
};

export default NotificationPreferences;
```

### Phase 4: Enhanced TodoForm Component

Update `client/src/components/TodoForm.jsx`:

```jsx
import React, { useState } from 'react';

const TodoForm = ({ onAddTodo }) => {
  const [input, setInput] = useState('');
  const [priority, setPriority] = useState('medium');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('');
  const [reminderMinutes, setReminderMinutes] = useState(15);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      const newTodo = {
        id: Date.now(),
        text: input.trim(),
        completed: false,
        status: 'todo',
        priority: priority,
        createdAt: new Date().toISOString(),
        reminderEnabled: reminderEnabled,
        reminderTime: reminderEnabled ? reminderTime : null,
        notificationPreferences: {
          reminderMinutes: parseInt(reminderMinutes)
        }
      };

      onAddTodo(newTodo);
      // Reset form
      setInput('');
      setPriority('medium');
      setReminderEnabled(false);
      setReminderTime('');
      setReminderMinutes(15);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="todo-form">
      <div className="input-group">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a new todo..."
          className="todo-input"
          required
        />

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="priority-select"
        >
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>

        <button type="submit" className="add-button">
          Add Todo
        </button>
      </div>

      {/* Reminder Section */}
      <div className="reminder-section">
        <label className="reminder-toggle">
          <input
            type="checkbox"
            checked={reminderEnabled}
            onChange={(e) => setReminderEnabled(e.target.checked)}
          />
          Set Reminder
        </label>

        {reminderEnabled && (
          <div className="reminder-options">
            <input
              type="datetime-local"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              className="reminder-time"
              required
            />

            <select
              value={reminderMinutes}
              onChange={(e) => setReminderMinutes(e.target.value)}
              className="reminder-minutes"
            >
              <option value={5}>5 min before</option>
              <option value={15}>15 min before</option>
              <option value={30}>30 min before</option>
              <option value={60}>1 hour before</option>
              <option value={120}>2 hours before</option>
              <option value={1440}>1 day before</option>
            </select>
          </div>
        )}
      </div>
    </form>
  );
};

export default TodoForm;
```

### Phase 5: Enhanced Todo Component

Update `client/src/Todo.js`:

```jsx
import React from 'react';
import './Todo.css';

function Todo({ todo, onToggle, onDelete }) {
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getPriorityLabel = (priority) => {
    switch (priority) {
      case 'high': return '🔴 High';
      case 'medium': return '🟡 Medium';
      case 'low': return '🟢 Low';
      default: return '⚪ Normal';
    }
  };

  const formatReminderTime = (reminderTime) => {
    if (!reminderTime) return null;
    const date = new Date(reminderTime);
    const now = new Date();
    const diffMs = date - now;
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 0) return 'Overdue';
    if (diffMins === 0) return 'Due now';
    if (diffMins < 60) return `Due in ${diffMins}m`;
    if (diffMins < 1440) return `Due in ${Math.floor(diffMins / 60)}h`;
    return `Due in ${Math.floor(diffMins / 1440)}d`;
  };

  return (
    <li
      className={`todo-item ${todo.completed ? 'completed' : ''}`}
      data-priority={todo.priority || 'medium'}
      data-status={todo.status || 'todo'}
    >
      <div className="todo-content">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
          className="checkbox"
        />
        <span
          onClick={() => onToggle(todo.id)}
          className={`todo-text ${todo.completed ? 'completed' : ''}`}
        >
          {todo.text}
        </span>
        <div className="todo-meta">
          <span
            className="priority-badge"
            style={{ backgroundColor: getPriorityColor(todo.priority) }}
            title={`Priority: ${todo.priority}`}
          >
            {getPriorityLabel(todo.priority)}
          </span>

          {todo.reminderEnabled && (
            <span
              className="reminder-badge"
              title={`Reminder: ${todo.reminderTime}`}
            >
              ⏰ {formatReminderTime(todo.reminderTime)}
            </span>
          )}

          {todo.status && (
            <span className="status-badge" title={`Status: ${todo.status}`}>
              {todo.status === 'todo' && '📋'}
              {todo.status === 'inprogress' && '🔄'}
              {todo.status === 'done' && '✅'}
            </span>
          )}
        </div>
      </div>
      <button onClick={() => onDelete(todo.id)} className="delete-button" title="Delete todo">
        <span className="delete-icon">✕</span>
      </button>
    </li>
  );
}

export default Todo;
```

### Phase 6: Update TodoApp Component

Update `client/src/components/TodoApp.jsx`:

```jsx
import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import Todo from '../Todo';
import KanbanBoard from './KanbanBoard';
import TodoForm from './TodoForm';
import NotificationPreferences from './NotificationPreferences';
import notificationService from '../services/notificationService';
import './TodoApp.css';
import '../Todo.css';

const TodoApp = () => {
  const [todos, setTodos] = useState([]);
  const [view, setView] = useState('list');
  const [filter, setFilter] = useState('all');
  const [showNotificationPrefs, setShowNotificationPrefs] = useState(false);
  const socketRef = useRef();

  useEffect(() => {
    // Initialize Socket.IO connection
    socketRef.current = io('http://localhost:5000');

    // Load initial todos
    socketRef.current.on('loadTodos', (initialTodos) => {
      console.log('Received initial todos:', initialTodos);
      setTodos(initialTodos);
    });

    // Handle new todo added
    socketRef.current.on('todoAdded', (newTodo) => {
      console.log('Todo added:', newTodo);
      setTodos(prevTodos => [...prevTodos, newTodo]);
    });

    // Handle todo updated
    socketRef.current.on('todoUpdated', (updatedTodo) => {
      console.log('Todo updated:', updatedTodo);
      setTodos(prevTodos =>
        prevTodos.map(todo =>
          todo.id === updatedTodo.id ? updatedTodo : todo
        )
      );
    });

    // Handle todo deleted
    socketRef.current.on('todoDeleted', (deletedId) => {
      console.log('Todo deleted:', deletedId);
      setTodos(prevTodos => prevTodos.filter(todo => todo.id !== deletedId));
    });

    // Handle notifications
    socketRef.current.on('notification', (notification) => {
      console.log('Received notification:', notification);
      notificationService.showNotification('Todo Reminder', {
        body: notification.todoText,
        data: { todoId: notification.todoId }
      });
    });

    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then(registration => {
          console.log('Service Worker registered:', registration);
        })
        .catch(error => {
          console.log('Service Worker registration failed:', error);
        });
    }

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  // ... existing methods (addTodo, toggleTodo, deleteTodo, updateTodoStatus)

  return (
    <div className="todo-app">
      <header className="todo-header">
        <h1>📝 Todo App</h1>
        <div className="header-controls">
          <button
            onClick={() => setShowNotificationPrefs(true)}
            className="notification-button"
            title="Notification Preferences"
          >
            🔔
          </button>
        </div>
      </header>

      <TodoForm onAddTodo={addTodo} />

      <div className="todo-controls">
        <div className="view-toggle">
          <button
            className={view === 'list' ? 'active' : ''}
            onClick={() => setView('list')}
          >
            📋 List View
          </button>
          <button
            className={view === 'kanban' ? 'active' : ''}
            onClick={() => setView('kanban')}
          >
            📊 Kanban Board
          </button>
        </div>

        <div className="filter-toggle">
          <button
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={filter === 'active' ? 'active' : ''}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
          <button
            className={filter === 'completed' ? 'active' : ''}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>
      </div>

      {view === 'list' ? (
        <div className="todo-list-container">
          {filteredTodos.length === 0 ? (
            <div className="empty-state">
              <p>No todos found. Add one above!</p>
            </div>
          ) : (
            <ul className="todo-list">
              {filteredTodos.map(todo => (
                <Todo
                  key={todo.id}
                  todo={todo}
                  onToggle={toggleTodo}
                  onDelete={deleteTodo}
                />
              ))}
            </ul>
          )}
        </div>
      ) : (
        <KanbanBoard
          todos={filteredTodos}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
          onStatusChange={updateTodoStatus}
        />
      )}

      <NotificationPreferences
        isOpen={showNotificationPrefs}
        onClose={() => setShowNotificationPrefs(false)}
      />
    </div>
  );
};

export default TodoApp;
```

## Testing Instructions

### 1. Start the Backend Server
```bash
cd server
npm start
```

### 2. Start the Frontend (in another terminal)
```bash
cd client
npm start
```

### 3. Test Push Notifications

1. **Open browser** and navigate to `http://localhost:3000`
2. **Click the notification bell** (🔔) in the header
3. **Enable notifications** when prompted
4. **Subscribe to push notifications**
5. **Create a todo with a reminder** set for a few minutes in the future
6. **Wait for the notification** to appear

### 4. Test Mobile Experience

1. **Open Chrome DevTools** (F12)
2. **Toggle device toolbar** (Ctrl+Shift+M)
3. **Select a mobile device** from the dropdown
4. **Test the notification flow** on mobile viewport

## Troubleshooting

### Common Issues:

1. **Service Worker not registering**
   - Ensure `public/sw.js` exists
   - Check browser console for errors
   - Try clearing service worker cache

2. **Push subscription failing**
   - Verify VAPID keys are correct
   - Check backend server is running on port 5000
   - Ensure HTTPS in production (required for push notifications)

3. **Notifications not appearing**
   - Check browser notification permissions
   - Verify notification preferences are enabled
   - Check browser console for errors

## Production Deployment

For production deployment, you'll need to:

1. **Update VAPID keys** with your own keys
2. **Use HTTPS** (required for push notifications)
3. **Update service worker URL** paths
4. **Configure environment variables** for VAPID keys

## Browser Support

- ✅ Chrome 42+
- ✅ Firefox 44+
- ✅ Safari 16+
- ✅ Edge 17+
- ✅ Mobile browsers with service worker support

This implementation provides a complete push notification system for your Todo application, working on both desktop and mobile devices!
