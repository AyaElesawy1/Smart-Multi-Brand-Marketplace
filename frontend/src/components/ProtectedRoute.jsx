import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export function CustomerRoute({ children }) {
  const { isAuthenticated, isBrandAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <span className="font-label-md text-label-md uppercase tracking-widest text-on-surface-variant">
          Loading Atelier Session...
        </span>
      </div>);
  }
  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location.pathname }} replace />;
  }
  if (isBrandAdmin) {
    return <Navigate to="/brand/dashboard" replace />;
  }
  return children;
}
export function BrandRoute({ children }) {
  const { isAuthenticated, isBrandAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <span className="font-label-md text-label-md uppercase tracking-widest text-on-surface-variant">
          Verifying Brand Partner Access...
        </span>
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location.pathname }} replace />;
  }
  if (!isBrandAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
}
