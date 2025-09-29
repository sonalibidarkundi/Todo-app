import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import Todo from './Todo';
import KanbanBoard from './components/KanbanBoard';
import './styles.css';

const socket = io('http://localhost:5000');

function App() {
  const [todos, setTodos] = useState([]);
  const [task, setTask] = useState('');
  const recognitionRef = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [useKanban, setUseKanban] = useState(false);

  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      console.warn('Speech Recognition API not supported in this browser.');
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setTask(transcript);
      setIsListening(false);
    };

    recognitionRef.current.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
    };
  }, []);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const addTodo = () => {
    if (task.trim() !== '') {
      const newTodo = { id: Date.now(), text: task, completed: false, status: 'todo' };
      socket.emit('addTodo', newTodo);
      setTask('');
    }
  };

  useEffect(() => {
    // Load initial todos from server
    socket.on('loadTodos', (loadedTodos) => {
      console.log('Received loadTodos event:', loadedTodos);
      setTodos(loadedTodos);
    });

    // Listen for new todos added by other clients
    socket.on('todoAdded', (newTodo) => {
      console.log('Received todoAdded event:', newTodo);
      setTodos(prevTodos => [...prevTodos, newTodo]);
    });

    // Listen for todo updates from other clients
    socket.on('todoUpdated', (updatedTodo) => {
      console.log('Received todoUpdated event:', updatedTodo);
      setTodos(prevTodos =>
        prevTodos.map(todo =>
          todo.id === updatedTodo.id ? updatedTodo : todo
        )
      );
    });

    // Listen for todo deletions from other clients
    socket.on('todoDeleted', (deletedId) => {
      console.log('Received todoDeleted event:', deletedId);
      setTodos(prevTodos => prevTodos.filter(todo => todo.id !== deletedId));
    });

    return () => {
      socket.off('loadTodos');
      socket.off('todoAdded');
      socket.off('todoUpdated');
      socket.off('todoDeleted');
    };
  }, []);

  const toggleComplete = (id) => {
    socket.emit('toggleTodo', id);
  };

  const deleteTodo = (id) => {
    socket.emit('deleteTodo', id);
  };

  const handleStatusChange = (id, status) => {
    socket.emit('updateStatus', { id, status });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      addTodo();
    }
  };

  return (
    <div className= app-container>
      <h1 className=app-title> Real-Time To-Do List</h1>
      <p className=app-subtitle>Stay organized with live synchronization</p>

      <div className=input-container>
        <input
          type=text
          placeholder=What do you need to do?
          value={task}
          onChange={(e) => setTask(e.target.value)}
          onKeyPress={handleKeyPress}
          className=input-field
        />
        <button onClick={addTodo} className=add-button>
          <span className=add-icon>+</span> Add
        </button>
        <button onClick={startListening} className=add-button style={{ marginLeft: '10px' }}>
          {isListening ? ' Listening...' : ' Voice Input'}
        </button>
        <button onClick={() => setUseKanban(!useKanban)} className=add-button style={{ marginLeft: '10px' }}>
          {useKanban ? 'Switch to List View' : 'Switch to Kanban View'}
        </button>
      </div>

      {useKanban ? (
        <KanbanBoard
          todos={todos}
          onToggle={toggleComplete}
          onDelete={deleteTodo}
          onStatusChange={handleStatusChange}
        />
      ) : (
        <>
          <div className=stats>
            <span>Total: {todos.length}</span>
            <span>Completed: {todos.filter(t => t.completed).length}</span>
          </div>

          <ul className=todo-list>
            {todos.length === 0 ? (
              <li className=empty-state>
                <span className=empty-icon></span>
                <p>No todos yet. Add one above!</p>
              </li>
            ) : (
              todos.map(todo => (
                <Todo
                  key={todo.id}
                  todo={todo}
                  onToggle={toggleComplete}
                  onDelete={deleteTodo}
                />
              ))
            )}
          </ul>
        </>
      )}
      <div className=footer>Made with  for productivity</div>
    </div>
  );
}

export default App;
