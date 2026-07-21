import { type ReactNode, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

// ─── Types ────────────────────────────────────────────────────────────────────

interface NavItem {
  label: string
  to?: string
  href?: string
  action?: 'logout'
  divider?: boolean
}

interface PublicLayoutProps {
  children: ReactNode
  className?: string
}

// ─── Navigation Config ─────────────────────────────────────────────────────────

const guestNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Tentang', href: '/#tentang' },
  { label: 'Jadwal', href: '/#jadwal' },
  { label: 'Komisi', href: '/#komisi' },
  { label: 'Berita', href: '/#berita' },
  { label: 'Artikel', href: '/#artikel' },
]

const memberNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Tentang', href: '/#tentang' },
  { label: 'Jadwal', to: '/jemaat/jadwal' },
  { label: 'Komisi', href: '/#komisi' },
  { label: 'Berita', to: '/jemaat/berita' },
  { label: 'Artikel', to: '/jemaat/artikel' },
  { label: 'Renungan', href: '/#artikel' },
  { label: 'Laporan Keuangan', to: '/jemaat/keuangan' },
  { label: 'Profil Saya', to: '/jemaat/profil' },
  { label: 'Logout', action: 'logout' },
]

const adminNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Dashboard Admin', to: '/admin/dashboard' },
  { label: 'Logout', action: 'logout' },
]

// ─── Component ────────────────────────────────────────────────────────────────

export default function PublicLayout({ children, className = '' }: PublicLayoutProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isAdmin = user && ['admin', 'superadmin', 'keuangan', 'audit'].includes(user.role)
  const nav = !user ? guestNav : isAdmin ? adminNav : memberNav

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const isActive = (item: NavItem) => {
    if (item.to) return location.pathname === item.to
    if (item.href) {
      const path = item.href.split('#')[0] || '/'
      return location.pathname === path
    }
    return false
  }

  const renderNavLink = (item: NavItem, idx: number, mobile = false) => {
    const base = mobile
      ? 'block px-4 py-3 rounded-xl text-base font-medium transition'
      : 'px-3 py-2 rounded-xl text-sm font-medium transition whitespace-nowrap'

    const active = isActive(item)
    const activeClass = active
      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
      : 'text-slate-400 hover:text-white hover:bg-slate-800'

    // Logout action button
    if (item.action === 'logout') {
      return (
        <button
          key={idx}
          onClick={handleLogout}
          className={`${base} ${activeClass} text-left w-full ${mobile ? '' : 'text-red-400 hover:text-red-300 hover:bg-red-500/10'}`}
        >
          🚪 {item.label}
        </button>
      )
    }

    // Divider
    if (item.divider) {
      return <hr key={idx} className="border-slate-700 my-2" />
    }

    // Anchor link (scroll to section)
    if (item.href) {
      return (
        <a
          key={idx}
          href={item.href}
          className={`${base} ${activeClass} inline-block`}
          onClick={() => setMobileOpen(false)}
        >
          {item.label}
        </a>
      )
    }

    // Router link
    if (item.to) {
      return (
        <Link
          key={idx}
          to={item.to}
          className={`${base} ${activeClass} inline-block`}
          onClick={() => setMobileOpen(false)}
        >
          {item.label}
        </Link>
      )
    }

    return null
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Decorative BG Blobs */}
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[160px] pointer-events-none z-0" />
      <div className="fixed bottom-1/4 right-1/4 w-[500px] h-[500px] bg-violet-500/5 rounded-full blur-[140px] pointer-events-none z-0" />

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* NAVBAR                                                               */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <nav className="relative z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 flex-shrink-0">
            <div className="w-9 h-9 flex items-center justify-center">
              <svg viewBox="0 0 40 40" className="w-9 h-9" fill="none">
                <rect width="40" height="40" rx="10" fill="url(#plg)" />
                <rect x="17" y="6" width="6" height="28" rx="3" fill="white" fillOpacity="0.95" />
                <rect x="8" y="14" width="24" height="6" rx="3" fill="white" fillOpacity="0.95" />
                <defs>
                  <linearGradient id="plg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#6366f1" />
                    <stop offset="1" stopColor="#4f46e5" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div className="hidden sm:block">
              <p className="font-extrabold text-white text-sm leading-tight tracking-wider">DSCM BATU</p>
              <p className="text-xs text-slate-500 leading-tight">Gereja Lokal</p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-1 overflow-x-auto">
            {nav.map((item, idx) => renderNavLink(item, idx, false))}
          </div>

          {/* Right section */}
          <div className="flex items-center gap-3 flex-shrink-0">
            {/* Guest: show Login button */}
            {!user && (
              <Link
                to="/login"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition shadow-lg shadow-indigo-600/20"
              >
                Masuk
              </Link>
            )}

            {/* Member/Admin: show user avatar */}
            {user && (
              <div className="hidden sm:flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-indigo-500/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-bold text-sm">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-white leading-tight truncate max-w-[120px]">{user.name}</p>
                  <p className="text-xs text-slate-500 leading-tight capitalize">{isAdmin ? user.role : 'Jemaat'}</p>
                </div>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition"
              aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            >
              {mobileOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-800 bg-slate-950/98 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-4 py-4 space-y-1 max-h-[70vh] overflow-y-auto">
              {nav.map((item, idx) => renderNavLink(item, idx, true))}

              {/* Mobile user info + logout (duplicate for non-admin) */}
              {user && !isAdmin && (
                <>
                  <hr className="border-slate-700 my-2" />
                  <div className="flex items-center gap-3 px-4 py-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-500/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-bold text-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* MAIN CONTENT                                                         */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <main className={`relative z-10 flex-1 ${className}`}>
        {children}
      </main>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* FOOTER                                                               */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <footer className="relative z-10 border-t border-slate-800 bg-slate-950/80">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Brand */}
            <div>
              <Link to="/" className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-base">
                  ✝️
                </div>
                <div>
                  <p className="font-extrabold text-white text-sm leading-tight tracking-wider">DSCM BATU</p>
                  <p className="text-xs text-slate-500 leading-tight">Gereja Lokal</p>
                </div>
              </Link>
              <p className="text-slate-500 text-sm leading-relaxed max-w-xs">
                Keluarga Allah yang bertumbuh dalam iman, kasih, dan pelayanan di kota Batu sejak 1985.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Tautan Cepat</h3>
              <ul className="space-y-2.5">
                {guestNav.map((item, idx) => {
                  if (item.to) {
                    return (
                      <li key={idx}>
                        <Link to={item.to} className="text-slate-400 hover:text-indigo-400 text-sm transition">
                          {item.label}
                        </Link>
                      </li>
                    )
                  }
                  if (item.href) {
                    return (
                      <li key={idx}>
                        <a href={item.href} className="text-slate-400 hover:text-indigo-400 text-sm transition">
                          {item.label}
                        </a>
                      </li>
                    )
                  }
                  return null
                })}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Kontak</h3>
              <ul className="space-y-2.5 text-slate-400 text-sm">
                <li className="flex items-start gap-2">
                  <span className="flex-shrink-0">📍</span>
                  <span>Jl. Gereja No. 123, Kota Batu, Jawa Timur</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex-shrink-0">📞</span>
                  <span>(0341) 123-4567</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex-shrink-0">✉️</span>
                  <span>info@dscmbatu.org</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-slate-600 text-xs">
              &copy; {new Date().getFullYear()} Gereja DSCM Batu. All rights reserved.
            </p>
            <p className="text-slate-600 text-xs">
              Dibangun dengan kasih 🙏
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
