import { useContext } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { PlanProvider } from './context/PlanContext';
import { ThemeProvider, ThemeContext } from './context/ThemeContext';
import PrivateRoute from './components/layout/PrivateRoute';
import Navbar from './components/layout/Navbar';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PlanSelection from './pages/PlanSelection';
import WorkoutDay from './pages/WorkoutDay';
import Progress from './pages/Progress';
import DietPlan from './pages/DietPlan';
import Goals from './pages/Goals';
import Profile from './pages/Profile';
import AIAssistance from './pages/AIAssistance';

const PUBLIC_ROUTES = ['/', '/login', '/register'];

function AppLayout() {
  const location = useLocation();
  const { isDark } = useContext(ThemeContext);
  const isPublic = PUBLIC_ROUTES.includes(location.pathname);

  const toastStyle = isDark
    ? { background: '#12121a', color: '#fff', border: '1px solid #1e1e2e' }
    : { background: '#ffffff', color: '#111827', border: '1px solid #e2e8f0' };

  return (
    <div
      className="min-h-screen relative"
      style={{ background: isDark ? '#0a0a0f' : '#f5f5fa' }}
    >
      {/* Purple smoke background */}
      <div className="smoke-layer" aria-hidden="true">
        <div className="smoke-orb" />
        <div className="smoke-orb" />
        <div className="smoke-orb" />
        <div className="smoke-orb" />
      </div>

      {!isPublic && <Navbar />}
      <main className={`relative z-10 ${!isPublic ? 'md:ml-60 p-4 md:p-6 pb-24 md:pb-6 max-w-4xl' : ''}`}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/plans" element={<PrivateRoute><PlanSelection /></PrivateRoute>} />
          <Route path="/workout" element={<PrivateRoute><WorkoutDay /></PrivateRoute>} />
          <Route path="/progress" element={<PrivateRoute><Progress /></PrivateRoute>} />
          <Route path="/diet" element={<PrivateRoute><DietPlan /></PrivateRoute>} />
          <Route path="/goals" element={<PrivateRoute><Goals /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/ai" element={<PrivateRoute><AIAssistance /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Toaster
        position="top-right"
        toastOptions={{
          style: toastStyle,
          success: { iconTheme: { primary: '#10b981', secondary: isDark ? '#fff' : '#111827' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: isDark ? '#fff' : '#111827' } },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PlanProvider>
          <AppLayout />
        </PlanProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
