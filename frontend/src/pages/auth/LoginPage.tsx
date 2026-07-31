import { useState, type FormEvent } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Shield, ExternalLink } from 'lucide-react'
import { motion } from 'framer-motion'
import { isAdminDomain, getPublicUrl } from '@/config/domain'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Ambil redirect path dari location state (jika diarahkan dari ProtectedRoute)
  const from = (location.state as { from?: string } | null)?.from || '/'
  const onAdminDomain = isAdminDomain()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)

      // Admin subdomain: redirect ke halaman admin yang dituju, atau dashboard
      if (onAdminDomain) {
        const target = from.startsWith('/admin/') ? from : '/admin/dashboard'
        navigate(target, { replace: true })
        return
      }

      // Redirect ke halaman yang dituju sebelumnya (default: landing)
      navigate(from, { replace: true })
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Email atau password salah.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-ivory-100 via-white to-ivory-100 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-64 bg-gradient-to-b from-gold-500/5 to-transparent pointer-events-none" />
      <div className="absolute -top-32 -right-32 w-80 h-80 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-ivory-300/30 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease }}
        className="w-full max-w-md relative"
      >
        <div className="bg-white/80 backdrop-blur-xl border border-ivory-200 rounded-3xl p-8 sm:p-10 shadow-[0_1px_2px_rgba(18,18,17,0.03),_0_8px_24px_rgba(18,18,17,0.06)]">
          {/* Logo / Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-500 to-gold-700 shadow-[0_4px_12px_rgba(202,145,24,0.25)] mb-4">
              <svg width="20" height="20" viewBox="0 0 18 18" fill="none">
                <path d="M9 1v16M1 9h16" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
              </svg>
            </div>
            <h1 className="text-2xl font-display font-bold text-ink-950">Selamat Datang</h1>
            <p className="text-ink-400 text-sm mt-1.5 font-sans">Masuk ke Portal Gereja DSCM Batu</p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block font-sans text-sm font-medium text-ink-700 mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="nama@gereja.com"
                className="input-admin"
              />
            </div>

            <div>
              <label htmlFor="password" className="block font-sans text-sm font-medium text-ink-700 mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="input-admin"
              />
            </div>

            <button
              id="btn-login"
              type="submit"
              disabled={loading}
              className="btn-admin btn-admin-primary w-full justify-center py-3.5 mt-2"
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

          {/* Back to home */}
          <div className="mt-6 pt-6 border-t border-ivory-200 text-center space-y-2">
            {onAdminDomain ? (
              <>
                <a
                  href={getPublicUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-sans text-sm text-ink-400 hover:text-ink-700 transition-colors inline-flex items-center gap-1.5"
                >
                  ← Buka Website Publik
                  <ExternalLink size={11} />
                </a>
                <div className="text-xs text-ink-300">
                  Login ini hanya untuk subdomain admin.
                </div>
              </>
            ) : (
              <Link
                to="/"
                className="font-sans text-sm text-ink-400 hover:text-ink-700 transition-colors"
              >
                ← Kembali ke Beranda
              </Link>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
