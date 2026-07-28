import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import api, { getCsrfCookie } from '@/lib/api'
import type { User } from '@/types'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<User>
  register: (name: string, email: string, password: string, passwordConfirmation: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // On first load, fetch the current user (if a session cookie exists)
  useEffect(() => {
    api.get<User>('/user')
      .then(res => setUser(res.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  // Listen for unauthorized events from API interceptor
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null)
      // ProtectedRoute akan handle redirect ke /login jika user
      // mencoba mengakses halaman yang butuh auth.
      // JANGAN redirect paksa — nanti guest yang buka landing page
      // malah tiba-tiba diarahkan ke login karena GET /api/user return 401.
    }
    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
  }, [])

  const login = async (email: string, password: string): Promise<User> => {
    await getCsrfCookie()
    const res = await api.post<{ user: User }>('/login', { email, password })
    setUser(res.data.user)
    return res.data.user
  }

  const register = async (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ) => {
    await getCsrfCookie()
    const res = await api.post<{ user: User }>('/register', {
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
    })
    setUser(res.data.user)
  }

  const logout = async () => {
    await api.post('/logout')
    setUser(null)
  }

  const refreshUser = async () => {
    const res = await api.get<User>('/user')
    setUser(res.data)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react(only-export-components)
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
