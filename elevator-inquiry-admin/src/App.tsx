import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { theme } from './styles/theme';
import AdminLayout from './components/Layout/AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inquiries from './pages/Inquiries';
import Motors from './pages/Motors';
import Sheaves from './pages/Sheaves';
import Ropes from './pages/Ropes';
import Liners from './pages/Liners';
import Switches from './pages/Switches';
import Drives from './pages/Drives';
import Users from './pages/Users';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>در حال بارگذاری...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <AdminLayout>{children}</AdminLayout>;
};

const AppRoutes: React.FC = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/admin" replace /> : <Login />} />
      <Route path="/admin" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/admin/inquiries" element={
        <ProtectedRoute>
          <Inquiries />
        </ProtectedRoute>
      } />
      <Route path="/admin/motors" element={
        <ProtectedRoute>
          <Motors />
        </ProtectedRoute>
      } />
      <Route path="/admin/sheaves" element={
        <ProtectedRoute>
          <Sheaves />
        </ProtectedRoute>
      } />
      <Route path="/admin/ropes" element={
        <ProtectedRoute>
          <Ropes />
        </ProtectedRoute>
      } />
      <Route path="/admin/liners" element={
        <ProtectedRoute>
          <Liners />
        </ProtectedRoute>
      } />
      <Route path="/admin/switches" element={
        <ProtectedRoute>
          <Switches />
        </ProtectedRoute>
      } />
      <Route path="/admin/drives" element={
        <ProtectedRoute>
          <Drives />
        </ProtectedRoute>
      } />
      <Route path="/admin/users" element={
        <ProtectedRoute>
          <Users />
        </ProtectedRoute>
      } />
      <Route path="/" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <AuthProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
