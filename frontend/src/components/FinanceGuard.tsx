import { useEffect, useRef, useState, type ReactNode, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, Shield, Eye, EyeOff } from 'lucide-react'
import api, { getCsrfCookie } from '@/lib/api'
import { useToast } from '@/components/Toast'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

interface FinanceGuardProps {
  children: ReactNode
}

/**
 * FinanceGuard — Route guard untuk halaman Laporan Keuangan.
 *
 * ✅ Login via form elegan (bukan alert browser).
 * ✅ Toast notifikasi: login berhasil / logout otomatis.
 * ✅ Session habis → langsung kembali ke guest.
 * ✅ Auto-logout via backend saat komponen unmount.
 * ✅ State login disimpan di React state (bukan cookie/storage).
 *
 * Flow:
 *   Buka /laporan-keuangan
 *     ↓ (belum login)
 *   Tampilkan form login (email + password)
 *     ↓ (login sukses → toast "Login berhasil")
 *   Tampilkan FinanceReportPage
 *     ↓ (klik Home / menu lain / session habis)
 *   FinanceGuard reset → POST /logout → toast logout
 */
export default function FinanceGuard({ children }: FinanceGuardProps) {
  const toast = useToast()
  const [authorized, setAuthorized] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const wasAuthorized = useRef(false) // track login state untuk toast logout

  // ── Session Expired: listener 401 global ────────────────────────────────
  useEffect(() => {
    const handler = () => {
      if (wasAuthorized.current) {
        toast.info('Sesi Anda telah berakhir. Silakan login kembali.')
        setAuthorized(false)
        wasAuthorized.current = false
      }
    }
    window.addEventListener('auth:unauthorized', handler)
    return () => window.removeEventListener('auth:unauthorized', handler)
  }, [toast])

  // ── Auto-logout saat komponen unmount (user pindah halaman) ─────────────
  useEffect(() => {
    return () => {
      if (wasAuthorized.current) {
        toast.info('Anda telah keluar dari laporan keuangan.')
      }
      // Hapus session di backend
      api.post('/logout').catch(() => {})
    }
  }, [toast])

  // ── Login handler ────────────────────────────────────────────────────────
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // CSRF cookie wajib untuk Sanctum stateful SPA
      await getCsrfCookie()
      // Login via Sanctum — backend akan set session cookie
      await api.post('/login', { email, password })
      setAuthorized(true)
      wasAuthorized.current = true
      setEmail('')
      setPassword('')
      toast.success('Login berhasil')
    } catch (err: any) {
      const status = err?.response?.status
      if (status === 422 || status === 401) {
        setError('Email atau password yang Anda masukkan salah. Silakan coba lagi.')
      } else if (status === 429) {
        setError('Terlalu banyak percobaan login. Silakan tunggu beberapa saat.')
      } else {
        setError('Terjadi kesalahan. Silakan coba lagi nanti.')
      }
    } finally {
      setLoading(false)
    }
  }

  // ── Authorized → render halaman laporan ──────────────────────────────────
  if (authorized) {
    return <>{children}</>
  }

  // ── Not authorized → tampilkan full-screen login ─────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-ivory-100 via-white to-ivory-100 relative overflow-hidden">
      {/* Decorative */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-64 bg-gradient-to-b from-gold-500/5 to-transparent pointer-events-none" />
      <div className="absolute -top-32 -right-32 w-80 h-80 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-ivory-300/30 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-white/80 backdrop-blur-xl border border-ivory-200 rounded-3xl p-8 sm:p-10 shadow-[0_1px_2px_rgba(18,18,17,0.03),_0_8px_24px_rgba(18,18,17,0.06)]">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-500 to-gold-700 shadow-[0_4px_12px_rgba(202,145,24,0.25)] mb-4">
              <Lock size={22} className="text-white" />
            </div>
            <h1 className="text-2xl font-display font-bold text-ink-950">Laporan Keuangan</h1>
            <p className="text-ink-400 text-sm mt-1.5 font-sans max-w-xs mx-auto">
              Masuk untuk melihat laporan keuangan gereja secara transparan.
            </p>
          </div>

          {/* Error */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2"
              >
                <span>⚠️</span> {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Info banner */}
          <div className="mb-5 p-3 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 text-xs leading-relaxed flex items-start gap-2">
            <Shield size={14} className="shrink-0 mt-0.5" />
            <span>
              Session hanya aktif selama Anda berada di halaman ini. Saat berpindah ke menu lain, Anda akan logout otomatis.
            </span>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="finance-email" className="block font-sans text-sm font-medium text-ink-700 mb-1.5">
                Email
              </label>
              <input
                id="finance-email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoFocus
                placeholder="nama@gereja.com"
                className="input-admin"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="finance-password" className="block font-sans text-sm font-medium text-ink-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="finance-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="input-admin pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-admin btn-admin-primary w-full justify-center py-3.5"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Memproses...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Lock size={15} /> Lihat Laporan
                </span>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  )
}
