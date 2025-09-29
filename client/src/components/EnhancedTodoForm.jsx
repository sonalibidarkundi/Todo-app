import React, { useState, useRef } from 'react';
import './AttractiveNotificationStyles.css';

const EnhancedTodoForm = ({ onAddTodo }) => {
  const [input, setInput] = useState('');
  const [priority, setPriority] = useState('medium');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('');
  const [reminderMinutes, setReminderMinutes] = useState(15);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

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

  const startVoiceInput = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();

      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => {
        setIsListening(true);
      };

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      try {
        recognitionRef.current.start();
      } catch (error) {
        console.error('Error starting speech recognition:', error);
      }
    } else {
      alert('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
    }
  };

  const stopVoiceInput = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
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

        <button
          type="button"
          onClick={isListening ? stopVoiceInput : startVoiceInput}
          className={`voice-button ${isListening ? 'listening' : ''}`}
          title={isListening ? 'Stop voice input' : 'Start voice input'}
        >
          {isListening ? '🎤 Stop' : '🎤 Voice'}
        </button>

        <button type="submit" className="add-button">
          Add Todo
        </button>
      </div>

      {/* Enhanced Reminder Section */}
      <div className="reminder-section">
        <label className="reminder-toggle">
          <input
            type="checkbox"
            checked={reminderEnabled}
            onChange={(e) => setReminderEnabled(e.target.checked)}
          />
          <span>🔔 Set Reminder</span>
        </label>

        {reminderEnabled && (
          <div className="reminder-options">
            <div className="reminder-input-group">
              <label>
                📅 Reminder Date & Time
              </label>
              <input
                type="datetime-local"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="reminder-time"
                required
                title="Select date and time for reminder"
              />
            </div>

            <div className="reminder-input-group">
              <label>
                ⏰ Notify Me
              </label>
              <select
                value={reminderMinutes}
                onChange={(e) => setReminderMinutes(e.target.value)}
                className="reminder-minutes"
                title="How many minutes before the reminder time to notify"
              >
                <option value={5}>5 min before</option>
                <option value={15}>15 min before</option>
                <option value={30}>30 min before</option>
                <option value={60}>1 hour before</option>
                <option value={120}>2 hours before</option>
                <option value={1440}>1 day before</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </form>
  );
};

export default EnhancedTodoForm;
