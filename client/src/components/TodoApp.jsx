import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import Todo from '../Todo';
import KanbanBoard from './KanbanBoard';
import TodoForm from './TodoForm';
import './TodoApp.css';
import '../Todo.css';

const TodoApp = () => {
  const [todos, setTodos] = useState([]);
  const [view, setView] = useState('list'); // 'list' or 'kanban'
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'completed'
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

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const addTodo = (todoText, priority = 'medium') => {
    const newTodo = {
      id: Date.now(),
      text: todoText,
      completed: false,
      status: 'todo',
      priority: priority,
      createdAt: new Date().toISOString()
    };

    if (socketRef.current) {
      socketRef.current.emit('addTodo', newTodo);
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

  return (
    <div className="todo-app">
      <header className="todo-header">
        <h1>📝 Todo App</h1>
        <div className="todo-stats">
          <span>Total: {totalCount}</span>
          <span>Completed: {completedCount}</span>
          <span>Active: {totalCount - completedCount}</span>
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
    </div>
  );
};

export default TodoApp;
