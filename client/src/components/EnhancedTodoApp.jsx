import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import Todo from '../TodoWithReminders';
import KanbanBoard from './KanbanBoard';
import EnhancedTodoForm from './EnhancedTodoForm';
import NotificationPreferences from './NotificationPreferences';
import notificationService from '../services/notificationService';
import './TodoApp.css';
import '../Todo.css';
import './AttractiveNotificationStyles.css';

const EnhancedTodoApp = () => {
  const [todos, setTodos] = useState([]);
  const [view, setView] = useState('list'); // 'list' or 'kanban'
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'completed'
  const [showNotificationPrefs, setShowNotificationPrefs] = useState(false);
  const [notificationStatus, setNotificationStatus] = useState('checking');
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

    // Initialize notifications
    const initializeNotifications = async () => {
      try {
        // Register service worker first
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.register('/sw.js');
          console.log('Service Worker registered:', registration);

          // Request notification permission
          const permission = await notificationService.requestPermission();
          console.log('Notification permission:', permission);

          if (permission) {
            // Subscribe to push notifications
            await notificationService.subscribeToPush();
            console.log('Subscribed to push notifications');
            setNotificationStatus('ready');
          } else {
            setNotificationStatus('denied');
          }
        } else {
          setNotificationStatus('unsupported');
        }
      } catch (error) {
        console.error('Error initializing notifications:', error);
        setNotificationStatus('error');
      }
    };

    initializeNotifications();

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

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

  const handleNotificationButtonClick = async () => {
    if (notificationStatus === 'denied') {
      // Try to request permission again
      try {
        const permission = await notificationService.requestPermission();
        if (permission) {
          await notificationService.subscribeToPush();
          setNotificationStatus('ready');
        }
      } catch (error) {
        console.error('Error requesting notification permission:', error);
      }
    } else {
      // Open notification preferences modal
      setShowNotificationPrefs(true);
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
      case 'denied': return 'Notifications blocked - click to enable';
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
          <button
            onClick={handleNotificationButtonClick}
            className={`notification-button ${notificationStatus}`}
            title={getNotificationStatusTitle()}
          >
            {getNotificationStatusIcon()}
          </button>
        </div>
      </header>

      <EnhancedTodoForm onAddTodo={addTodo} />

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

      <NotificationPreferences
        isOpen={showNotificationPrefs}
        onClose={() => setShowNotificationPrefs(false)}
      />
    </div>
  );
};

export default EnhancedTodoApp;
