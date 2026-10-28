import { useEffect, useRef, useState, type ReactNode, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, Shield, User, AlertCircle, ArrowLeft } from 'lucide-react'
import { getCsrfCookie } from '@/lib/api'
import financeApi, { setFinanceNama, setFinanceToken } from '@/lib/finance'
import { useToast } from '@/components/Toast'
import ChurchLogo from '@/components/ChurchLogo'
import InputField from '@/components/InputField'
import { SITE_NAME } from '@/config/brand'
import { mapLoginFieldErrors } from '@/lib/utils'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

interface FinanceGuardProps {
  children: ReactNode
}

/**
 * FinanceGuard — Route guard untuk halaman Laporan Keuangan.
 *
 * REQUIREMENT CLIENT (page-scoped session):
 *   [1] Membuka /laporan-keuangan WAJIB login terlebih dahulu.
 *   [2] Keluar dari halaman (pindah menu lain) → otomatis logout.
 *   [3] Ingin lihat lagi → harus login lagi.
 *
 * Implementasi (token pendek — TERPISAH dari session admin):
 *   - Login via POST /api/finance/login → backend membuat Sanctum token
 *     pendek (ability 'finance', TTL 60 menit) TANPA session cookie.
 *   - Token disimpan di memory (lib/finance.ts) dan dikirim via
 *     Authorization: Bearer ke endpoint laporan keuangan.
 *   - Keluar halaman (unmount) → POST /api/finance/logout → token di-revoke.
 *     Session admin panel TIDAK tersentuh sama sekali.
 *   - `didLoginRef` guard: logout saat unmount HANYA dikirim jika user
 *     benar-benar login di mount ini — aman terhadap StrictMode double-mount.
 */
export default function FinanceGuard({ children }: FinanceGuardProps) {
  const toast = useToast()
  // `toast` (nilai context) berubah referensi setiap ToastProvider re-render
  // (mis. saat toast muncul/hilang). Jika dipakai langsung di dep array effect,
  // cleanup effect ikut jalan saat re-render → logout palsu saat baru login.
  // Ref ini memastikan efek auto-logout HANYA jalan saat unmount beneran.
  const toastRef = useRef(toast)
  toastRef.current = toast

  const [authorized, setAuthorized] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  // Banner untuk error umum (jaringan/5xx); error validasi per-field
  // ditampilkan langsung di bawah input masing-masing (varian error InputField).
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  const clearFieldError = (key: string) => setFieldErrors(fe => {
    if (!fe[key]) return fe
    const next = { ...fe }
    delete next[key]
    return next
  })

  /** True hanya jika user benar-benar login pada mount ini (bukan StrictMode simulasi). */
  const didLoginRef = useRef(false)

  // ── Token expired saat viewing → kembali ke form login ──────────────────
  useEffect(() => {
    const handler = () => {
      if (!didLoginRef.current) return
      didLoginRef.current = false
      setFinanceToken(null)
      setFinanceNama(null)
      setAuthorized(false)
      toastRef.current.info('Sesi laporan keuangan telah berakhir. Silakan login kembali.')
    }
    window.addEventListener('finance:unauthorized', handler)
    return () => window.removeEventListener('finance:unauthorized', handler)
  }, [])

  // ── Auto-logout saat keluar halaman (user pindah menu lain) ─────────────
  useEffect(() => {
    return () => {
      // HANYA logout jika benar-benar login di mount ini.
      // Dep array KOSONG + toastRef: cleanup ini hanya berjalan saat
      // komponen BENAR-BENAR unmount (pindah menu lain).
      // - StrictMode di dev men-trigger cleanup seketika saat mount
      //   (mount → unmount → mount) — guard didLoginRef mencegah logout palsu.
      // - Tidak bergantung `toast` agar cleanup TIDAK ikut jalan saat
      //   ToastProvider re-render (yang dulu membuat logout palsu
      //   tepat setelah login sukses / setiap toast muncul).
      if (!didLoginRef.current) return

      toastRef.current.info('Anda telah keluar dari laporan keuangan.')
      // Revoke token finance di backend → kembali harus login lagi.
      financeApi.post('/finance/logout').catch(() => {})
      // Bersihkan token dari memory.
      setFinanceToken(null)
      setFinanceNama(null)
    }
  }, [])

  // ── Login handler ────────────────────────────────────────────────────────
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      // CSRF cookie wajib untuk Sanctum stateful SPA
      await getCsrfCookie()
      // Login khusus finance — backend membuat token pendek (tanpa session cookie)
      // Kredensial = USERNAME + password (member tidak perlu email).
      const res = await financeApi.post<{ token: string; expires_at: string; nama?: string }>(
        '/finance/login',
        { username, password },
      )
      // Simpan token di memory; request laporan keuangan otomatis memakainya.
      setFinanceToken(res.data.token)
      setFinanceNama(res.data.nama?.trim() || null)
      didLoginRef.current = true
      setAuthorized(true)
      setUsername('')
      setPassword('')
      setFieldErrors({})
      toast.success('Login berhasil')
    } catch (err: any) {
      // Error validasi server (field kosong / kredensial salah) → per-field.
      // Banner hanya untuk error lain (429, jaringan, 5xx, dll).
      const fe = mapLoginFieldErrors(err?.response?.data?.errors)
      if (Object.keys(fe).length > 0) {
        setFieldErrors(fe)
        return
      }
      const status = err?.response?.status
      if (status === 422 || status === 401) {
        setError('Username atau password yang Anda masukkan salah. Silakan coba lagi.')
      } else if (status === 429) {
        setError('Terlalu banyak percobaan login. Silakan tunggu beberapa saat.')
      } else {
        setError('Terjadi kesalahan. Silakan coba lagi nanti.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  // ── Authorized → render halaman laporan ──────────────────────────────────
  if (authorized) {
    return <>{children}</>
  }

  // ── Not authorized → tampilkan full-screen login (mobile-first) ──────────
  return (
    <div className="min-h-dvh flex items-center justify-center px-4 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:py-10 bg-gradient-to-b from-ivory-100 via-white to-ivory-100 relative overflow-hidden">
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
        <div className="bg-white/85 backdrop-blur-xl border border-ivory-200 rounded-3xl overflow-hidden shadow-[0_1px_2px_rgba(18,18,17,0.03),_0_8px_24px_rgba(18,18,17,0.06)]">
          {/* Gold accent bar */}
          <div className="h-1.5 bg-gradient-to-r from-gold-500/80 via-gold-600 to-gold-500/80" />

          <div className="p-6 sm:p-10">
            {/* Header */}
            <div className="text-center mb-7">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-500 to-gold-700 shadow-[0_4px_12px_rgba(202,145,24,0.25)] mb-4">
                {/* Logo tanpa kotak — gambar logo tampil langsung (transparan) */}
                <ChurchLogo className="w-12 h-12" />
              </div>
              <h1 className="text-2xl font-display font-bold text-ink-950">Laporan Keuangan</h1>
              <p className="text-ink-400 text-sm mt-1.5 font-sans max-w-xs mx-auto leading-relaxed">
                Masuk dengan akun yang diberikan pengurus untuk melihat laporan keuangan {SITE_NAME} secara transparan.
              </p>
            </div>

            {/* Error — dengan animasi shake untuk umpan balik jelas di layar kecil */}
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

            {/* Info banner */}
            <div className="mb-5 p-3.5 rounded-xl bg-gold-50/80 border border-gold-200/80 text-gold-700 text-xs leading-relaxed flex items-start gap-2.5">
              <Shield size={15} className="shrink-0 mt-0.5" />
              <span>
                Sesi hanya aktif selama Anda di halaman ini. Pindah ke menu lain → otomatis keluar.
              </span>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <InputField
                id="finance-username"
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
                id="finance-password"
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
                type="submit"
                disabled={submitting}
                className="w-full min-h-[52px] rounded-xl bg-gradient-to-br from-gold-600 to-gold-700 text-white font-sans text-[15px] font-semibold flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(202,145,24,0.3)] transition-all duration-200 hover:shadow-[0_6px_20px_rgba(202,145,24,0.4)] hover:brightness-105 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none"
              >
                {submitting ? (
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

            {/* Footer note */}
            <p className="mt-6 pt-5 border-t border-ivory-200 text-center font-sans text-[11px] text-ink-300 leading-relaxed">
              Belum punya akun? Hubungi pengurus {SITE_NAME} untuk mendapatkan akses.
            </p>
          </div>
        </div>

        {/* Back to home — target sentuh lebar untuk navigasi mobile */}
        <Link
          to="/"
          className="mt-4 flex items-center justify-center gap-1.5 py-3.5 px-4 rounded-xl font-sans text-sm font-medium text-ink-400 hover:text-gold-700 hover:bg-white/60 active:scale-[0.98] transition-all duration-200"
        >
          <ArrowLeft size={15} /> Kembali ke Beranda
        </Link>
      </motion.div>
    </div>
  )
}
