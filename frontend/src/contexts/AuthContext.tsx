import React, { createContext, useContext, useState, useEffect, useRef, type ReactNode } from 'react'
import api, { getCsrfCookie } from '@/lib/api'
import type { User } from '@/types'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (username: string, password: string) => Promise<User>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  /**
   * Session "epoch". Bertambah setiap kali terjadi login/logout/401.
   *
   * Race condition yang dicegah:
   *  1. App mount → hydration GET /user dikirim (belum ada session).
   *  2. User login sangat cepat (autofill + Enter) → POST /login sukses → user di-set.
   *  3. Response 401 hydration (dikirim SEBELUM login) baru tiba belakangan.
   *     Tanpa guard, response basi ini akan menimpa state user yang baru login
   *     → "langsung terlogout" padahal baru saja login.
   *
   * Solusi: hydration mencatat epoch saat mulai; hasilnya hanya dipakai jika
   * epoch masih sama (tidak ada login/logout/401 di sela-sela request).
   */
  const authEpochRef = useRef(0)

  // On first load, fetch the current user (if a session cookie exists)
  useEffect(() => {
    const epochAtStart = authEpochRef.current
    let cancelled = false

    // skipAuthEvent: 401 hydration utk guest adalah hal NORMAL (belum login),
    // jadi TIDAK boleh memicu event global auth:unauthorized (yang akan
    // mereset user yang mungkin sudah login di sela-sela request ini).
    api.get<User>('/user', { skipAuthEvent: true })
      .then(res => {
        if (cancelled || authEpochRef.current !== epochAtStart) return
        setUser(res.data)
      })
      .catch(() => {
        // 401 di sini normal utk guest — user tetap null.
        // Tapi jangan timpa state jika ada login/logout di sela-sela request.
        if (cancelled || authEpochRef.current !== epochAtStart) return
        setUser(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [])

  // Listen for unauthorized events from API interceptor
  useEffect(() => {
    const handleUnauthorized = () => {
      authEpochRef.current++ // invalidate semua response in-flight yang basi
      setUser(null)
      // ProtectedRoute akan handle redirect ke /login jika user
      // mencoba mengakses halaman yang butuh auth.
      // JANGAN redirect paksa — nanti guest yang buka landing page
      // malah tiba-tiba diarahkan ke login karena GET /api/user return 401.
    }
    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
  }, [])

  const login = async (username: string, password: string): Promise<User> => {
    await getCsrfCookie()
    const res = await api.post<{ user: User }>('/login', { username, password })
    authEpochRef.current++ // hasil hydration yang basi tidak lagi valid
    setUser(res.data.user)
    return res.data.user
  }

  const logout = async () => {
    await api.post('/logout')
    authEpochRef.current++
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
