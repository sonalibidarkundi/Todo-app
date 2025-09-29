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

    if (diffMins < 0) return { text: 'Overdue', urgent: true };
    if (diffMins === 0) return { text: 'Due now', urgent: true };
    if (diffMins < 60) return { text: `Due in ${diffMins}m`, urgent: false };
    if (diffMins < 1440) return { text: `Due in ${Math.floor(diffMins / 60)}h`, urgent: false };
    return { text: `Due in ${Math.floor(diffMins / 1440)}d`, urgent: false };
  };

  const reminderInfo = formatReminderTime(todo.reminderTime);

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

          {todo.reminderEnabled && reminderInfo && (
            <span
              className={`reminder-badge ${reminderInfo.urgent ? 'urgent' : ''}`}
              title={`Reminder: ${todo.reminderTime}`}
            >
              ⏰ {reminderInfo.text}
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
