import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import BookAppointmentPage from './pages/BookAppointmentPage';
import LoginPage from './pages/LoginPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';
import './styles.css';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <NavBar />
      <main>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/book" element={<ProtectedRoute><BookAppointmentPage /></ProtectedRoute>} />
          <Route path="/my-appointments" element={<ProtectedRoute><MyAppointmentsPage /></ProtectedRoute>} />
          <Route path="/doctor" element={
            <ProtectedRoute role="doctor">
              <Suspense fallback={<p role="status">Loading doctor tools…</p>}><DoctorPanel /></Suspense>
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </AuthProvider>
  </BrowserRouter>,
);
