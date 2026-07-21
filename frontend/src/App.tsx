import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import ProtectedRoute from '@/components/ProtectedRoute'

// Auth Pages
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'

// Admin Pages
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage'
import AdminJadwalPage from '@/pages/admin/AdminJadwalPage'
import AdminJadwalCreatePage from '@/pages/admin/AdminJadwalCreatePage'
import AdminJadwalEditPage from '@/pages/admin/AdminJadwalEditPage'
import AdminAbsensiPage from '@/pages/admin/AdminAbsensiPage'
import AdminKeuanganPage from '@/pages/admin/AdminKeuanganPage'

// Jemaat Pages
import JemaatDashboardPage from '@/pages/jemaat/JemaatDashboardPage'
import JemaatKeuanganPage from '@/pages/jemaat/JemaatKeuanganPage'

/**
 * Root redirect: sends authenticated users to their role-based dashboard.
 */
function RootRedirect() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  const isAdmin = ['admin', 'superadmin', 'keuangan', 'audit'].includes(user.role)
  return <Navigate to={isAdmin ? '/admin/dashboard' : '/jemaat/dashboard'} replace />
}

function AppRoutes() {
  return (
    <Routes>
      {/* Root */}
      <Route path="/" element={<RootRedirect />} />

      {/* Auth */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Admin */}
      <Route path="/admin/dashboard" element={
        <ProtectedRoute requiredRole="admin"><AdminDashboardPage /></ProtectedRoute>
      } />
      <Route path="/admin/jadwal" element={
        <ProtectedRoute requiredRole="admin"><AdminJadwalPage /></ProtectedRoute>
      } />
      <Route path="/admin/jadwal/create" element={
        <ProtectedRoute requiredRole="admin"><AdminJadwalCreatePage /></ProtectedRoute>
      } />
      <Route path="/admin/jadwal/:id/edit" element={
        <ProtectedRoute requiredRole="admin"><AdminJadwalEditPage /></ProtectedRoute>
      } />
      <Route path="/admin/absensi" element={
        <ProtectedRoute requiredRole="admin"><AdminAbsensiPage /></ProtectedRoute>
      } />
      <Route path="/admin/keuangan" element={
        <ProtectedRoute requiredRole="admin"><AdminKeuanganPage /></ProtectedRoute>
      } />

      {/* Jemaat */}
      <Route path="/jemaat/dashboard" element={
        <ProtectedRoute requiredRole="anggota"><JemaatDashboardPage /></ProtectedRoute>
      } />
      <Route path="/jemaat/keuangan" element={
        <ProtectedRoute requiredRole="anggota"><JemaatKeuanganPage /></ProtectedRoute>
      } />

      {/* 404 fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
