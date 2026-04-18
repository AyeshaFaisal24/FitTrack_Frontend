import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Workouts from './pages/Workouts';
import Nutrition from './pages/Nutrition';
import Profile from './pages/Profile';
import Sleep from './pages/Sleep';
import Water from './pages/Water';
import Measurements from './pages/Measurements';
import Plans from './pages/Plans';
import AdminDashboard from './pages/AdminDashboard';
import AppLayout from './components/AppLayout';
import './styles/main.css';

const Loader = () => (
  <div className="app-loading">
    <div className="loading-spinner"></div>
    <p>Loading FitTrack...</p>
  </div>
);

// Requires login
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <Loader />;
  return isAuthenticated ? children : <Navigate to="/" replace />;
};

// Blocks admins from accessing regular user pages
const UserOnlyRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();
  if (loading) return <Loader />;
  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (user?.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
  return children;
};

// Requires login AND ADMIN role
const AdminRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();
  if (loading) return <Loader />;
  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (user?.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;
  return children;
};

// Only for guests — redirect to role-appropriate home
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();
  if (loading) return <Loader />;
  if (isAuthenticated) {
    return <Navigate to={user?.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'} replace />;
  }
  return children;
};

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />

        {/* Protected user layout */}
        <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route path="dashboard"    element={<UserOnlyRoute><Dashboard /></UserOnlyRoute>} />
          <Route path="workouts"     element={<UserOnlyRoute><Workouts /></UserOnlyRoute>} />
          <Route path="plans"        element={<Plans />} />
          <Route path="nutrition"    element={<Nutrition />} />
          <Route path="sleep"        element={<Sleep />} />
          <Route path="water"        element={<Water />} />
          <Route path="measurements" element={<Measurements />} />
          <Route path="profile"      element={<Profile />} />
        </Route>

        {/* Admin-only routes */}
        <Route path="/admin" element={<AdminRoute><AppLayout /></AdminRoute>}>
          <Route path="dashboard" element={<AdminDashboard />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>;
}