import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth';

// Note: this only controls what the UI shows. The Flask API is not authenticated.
const ProtectedRoute = ({ role, children }) => {
  const auth = useAuth();
  if (auth.loading) return null;
  if (!auth.session) return <Navigate to="/login" replace />;
  if (role && auth.role !== role) return <Navigate to="/dashboard" replace />;
  return children;
};

export default ProtectedRoute;
