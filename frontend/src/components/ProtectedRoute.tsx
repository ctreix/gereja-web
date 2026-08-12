import { type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

interface ProtectedRouteProps {
  children: ReactNode
  requiredRole?: 'admin'
}

/**
 * Route protection — HANYA dipakai di SPA admin (AdminApp.tsx).
 *
 * Arsitektur dua-SPA (2026-08-04): web publik dan panel admin terpisah.
 * Web publik tidak punya /login maupun /admin/*; halaman laporan keuangan
 * di web publik memakai token finance terpisah (FinanceGuard), bukan guard ini.
 *
 * Matrix akses (SPA admin):
 * ┌─────────────┬─────────┬─────────┐
 * │ Route       │ Guest   │ Admin   │
 * ├─────────────┼─────────┼─────────┤
 * │ /login      │ [ok]    │ [ok]    │
 * │ /admin/*    │ →login  │ [ok]    │
 * └─────────────┴─────────┴─────────┘
 */
export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const location = useLocation()

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-ivory-100">
        <div className="w-10 h-10 border-4 border-gold-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // Guest → redirect ke login, bawa current path sebagai state 'from'
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  // Admin-only route — guest sudah ditangkep di atas
  if (requiredRole === 'admin' && user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
