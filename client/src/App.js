import React from 'react';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Header from './components/Header';
import TodoAppWithNotifications from './components/TodoAppWithNotifications';
import './EnhancedApp.css';

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <ProtectedRoute>
          <Header />
          <TodoAppWithNotifications />
        </ProtectedRoute>
      </div>
    </AuthProvider>
  );
}

export default App;
