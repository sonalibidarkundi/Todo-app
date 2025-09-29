import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import Auth from './Auth';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return children;
};

export default ProtectedRoute;
