import { type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

interface ProtectedRouteProps {
  children: ReactNode
  requiredRole?: 'admin' | 'anggota'
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  const isAdminRole = ['admin', 'superadmin', 'keuangan', 'audit'].includes(user.role)

  if (requiredRole === 'admin' && !isAdminRole) {
    return <Navigate to="/jemaat/dashboard" replace />
  }

  if (requiredRole === 'anggota' && user.role !== 'anggota') {
    return <Navigate to="/admin/dashboard" replace />
  }

  return <>{children}</>
}
