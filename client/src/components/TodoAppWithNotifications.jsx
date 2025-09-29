import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../contexts/AuthContext';
import Todo from '../TodoWithReminders.js';
import KanbanBoard from './KanbanBoard';
import TodoForm from './TodoFormWithReminders';
import ReminderSettings from './ReminderSettings';
import notificationService from '../services/notificationService';
import './TodoApp.css';
import '../Todo.css';
import './ReminderSettings.css';

const TodoApp = () => {
  const { user } = useAuth();
  const [todos, setTodos] = useState([]);
  const [view, setView] = useState('list'); // 'list' or 'kanban'
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'completed'
  const [showNotificationPrefs, setShowNotificationPrefs] = useState(false);
  const [showReminderSettings, setShowReminderSettings] = useState(false);
  const [notificationStatus, setNotificationStatus] = useState('checking');
  const socketRef = useRef();

  useEffect(() => {
    if (!user) {
      console.log('User not authenticated, skipping socket connection');
      return;
    }

    // Initialize Socket.IO connection
    socketRef.current = io('http://localhost:5000');

    // Authenticate the socket connection
    socketRef.current.emit('authenticate', user.id);

    // Load initial todos
    socketRef.current.on('loadTodos', (initialTodos) => {
      console.log('Received initial todos for user:', user.id, initialTodos);
      setTodos(initialTodos);
    });

    // Handle new todo added
    socketRef.current.on('todoAdded', (newTodo) => {
      console.log('Todo added for user:', user.id, newTodo);
      setTodos(prevTodos => [...prevTodos, newTodo]);
    });

    // Handle todo updated
    socketRef.current.on('todoUpdated', (updatedTodo) => {
      console.log('Todo updated for user:', user.id, updatedTodo);
      setTodos(prevTodos =>
        prevTodos.map(todo =>
          todo.id === updatedTodo.id ? updatedTodo : todo
        )
      );
    });

    // Handle todo deleted
    socketRef.current.on('todoDeleted', (deletedId) => {
      console.log('Todo deleted for user:', user.id, deletedId);
      setTodos(prevTodos => prevTodos.filter(todo => todo.id !== deletedId));
    });

    // Handle notifications
    socketRef.current.on('notification', (notification) => {
      console.log('Received notification for user:', user.id, notification);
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
          setNotificationStatus('ready');
        })
        .catch(error => {
          console.log('Service Worker registration failed:', error);
          setNotificationStatus('error');
        });
    } else {
      setNotificationStatus('unsupported');
    }

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user]);

  const addTodo = (todoData) => {
    if (socketRef.current) {
      socketRef.current.emit('addTodo', todoData);
    }
  };

  const toggleTodo = (id) => {
    if (socketRef.current) {
      socketRef.current.emit('toggleTodo', id);
    }
  };

  const deleteTodo = (id) => {
    if (socketRef.current) {
      socketRef.current.emit('deleteTodo', id);
    }
  };

  const updateTodoStatus = (id, status) => {
    if (socketRef.current) {
      socketRef.current.emit('updateStatus', { id, status });
    }
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const completedCount = todos.filter(todo => todo.completed).length;
  const totalCount = todos.length;
  const reminderCount = todos.filter(todo => todo.reminderEnabled).length;

  const getNotificationStatusIcon = () => {
    switch (notificationStatus) {
      case 'ready': return '🔔';
      case 'checking': return '⏳';
      case 'error': return '⚠️';
      case 'unsupported': return '🚫';
      default: return '❓';
    }
  };

  const getNotificationStatusTitle = () => {
    switch (notificationStatus) {
      case 'ready': return 'Notifications enabled';
      case 'checking': return 'Checking notification support...';
      case 'error': return 'Notification setup failed';
      case 'unsupported': return 'Notifications not supported';
      default: return 'Unknown status';
    }
  };

  return (
    <div className="todo-app">
      <header className="todo-header">
        <h1>📝 Todo App</h1>
        <div className="header-controls">
          <div className="todo-stats">
            <span>Total: {totalCount}</span>
            <span>Completed: {completedCount}</span>
            <span>Active: {totalCount - completedCount}</span>
            {reminderCount > 0 && (
              <span>Reminders: {reminderCount}</span>
            )}
          </div>
          <div className="header-buttons">
            <button
              onClick={() => setShowReminderSettings(true)}
              className="reminder-settings-button"
              title="Open Reminder Settings"
            >
              ⏰ Settings
            </button>
            <button
              onClick={() => setShowNotificationPrefs(true)}
              className={`notification-button ${notificationStatus}`}
              title={getNotificationStatusTitle()}
            >
              {getNotificationStatusIcon()}
            </button>
          </div>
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
              {notificationStatus === 'ready' && (
                <p className="empty-state-hint">
                  💡 You can set reminders for your todos using the notification preferences!
                </p>
              )}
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

      <ReminderSettings
        isOpen={showReminderSettings}
        onClose={() => setShowReminderSettings(false)}
        onSave={(settings) => {
          console.log('Reminder settings saved:', settings);
          // Here you can add logic to save settings to backend or global state
        }}
      />
    </div>
  );
};

export default TodoApp;
