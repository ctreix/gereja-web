import { useState, type FormEvent } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { PUBLIC_SITE_URL, SITE_NAME } from '@/config/brand'
import { Shield, User, Lock, AlertCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import ChurchLogo from '@/components/ChurchLogo'
import InputField from '@/components/InputField'
import { mapLoginFieldErrors } from '@/lib/utils'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Ambil redirect path dari location state (jika diarahkan dari ProtectedRoute)
  const from = (location.state as { from?: string } | null)?.from || '/'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  // Banner untuk error umum (jaringan/5xx); error validasi per-field
  // ditampilkan langsung di bawah input masing-masing (varian error InputField).
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const clearFieldError = (key: string) => setFieldErrors(fe => {
    if (!fe[key]) return fe
    const next = { ...fe }
    delete next[key]
    return next
  })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setFieldErrors({})
    setLoading(true)
    try {
      await login(username, password)
      navigate(from, { replace: true })
    } catch (err: any) {
      // Error validasi server (field kosong / kredensial salah) → per-field.
      // Banner hanya untuk error lain (jaringan, 5xx, dll).
      const fe = mapLoginFieldErrors(err?.response?.data?.errors)
      if (Object.keys(fe).length > 0) {
        setFieldErrors(fe)
      } else {
        setError(err?.response?.data?.message ?? 'Username atau password salah.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center px-4 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:py-10 bg-gradient-to-b from-ivory-100 via-white to-ivory-100 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-64 bg-gradient-to-b from-gold-500/5 to-transparent pointer-events-none" />
      <div className="absolute -top-32 -right-32 w-80 h-80 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-ivory-300/30 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-white/85 backdrop-blur-xl border border-ivory-200 rounded-3xl overflow-hidden shadow-[0_1px_2px_rgba(18,18,17,0.03),_0_8px_24px_rgba(18,18,17,0.06)]">
          {/* Gold accent bar */}
          <div className="h-1.5 bg-gradient-to-r from-gold-500/80 via-gold-600 to-gold-500/80" />

          <div className="p-6 sm:p-10">
            {/* Logo / Header */}
            <div className="text-center mb-7">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-500 to-gold-700 shadow-[0_4px_12px_rgba(202,145,24,0.25)] mb-4">
                {/* Logo tanpa kotak — gambar logo tampil langsung (transparan) */}
                <ChurchLogo className="w-12 h-12" />
              </div>
              <h1 className="text-2xl font-display font-bold text-ink-950">Selamat Datang</h1>
              <p className="text-ink-400 text-sm mt-1.5 font-sans">Masuk ke Portal {SITE_NAME}</p>
            </div>

            {/* Error — animasi shake untuk umpan balik jelas */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0, x: [0, -6, 6, -4, 4, 0] }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  role="alert"
                  className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-start gap-2.5"
                >
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span className="leading-snug">{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-4">
              <InputField
                id="username"
                label="Username"
                value={username}
                onChange={v => { setUsername(v); clearFieldError('username') }}
                placeholder="nama_user"
                icon={<User size={17} />}
                error={fieldErrors.username}
                autoComplete="username"
                enterKeyHint="next"
                required
                autoFocus
              />

              <InputField
                id="password"
                label="Password"
                type="password"
                value={password}
                onChange={v => { setPassword(v); clearFieldError('password') }}
                placeholder="••••••••"
                icon={<Lock size={17} />}
                error={fieldErrors.password}
                autoComplete="current-password"
                enterKeyHint="go"
                required
                showPasswordToggle
                showPassword={showPassword}
                onTogglePassword={() => setShowPassword(v => !v)}
              />

              <button
                id="btn-login"
                type="submit"
                disabled={loading}
                className="w-full min-h-[52px] mt-2 rounded-xl bg-gradient-to-br from-gold-600 to-gold-700 text-white font-sans text-[15px] font-semibold flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(202,145,24,0.3)] transition-all duration-200 hover:shadow-[0_6px_20px_rgba(202,145,24,0.4)] hover:brightness-105 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Memproses...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Shield size={15} /> Masuk
                  </span>
                )}
              </button>
            </form>

            {/* Back to public website */}
            <div className="mt-6 pt-5 border-t border-ivory-200 text-center">
              <a
                href={PUBLIC_SITE_URL}
                className="inline-flex items-center justify-center gap-1.5 py-3 px-4 font-sans text-sm text-ink-400 hover:text-gold-700 transition-colors"
              >
                ← Kembali ke Beranda
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
