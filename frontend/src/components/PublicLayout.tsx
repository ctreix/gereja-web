import { type ReactNode, useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

// ─── Types ────────────────────────────────────────────────────────────────────

interface NavItem {
  label: string
  to?: string
  href?: string
  action?: 'logout'
  children?: NavItem[]
}

interface PublicLayoutProps {
  children: ReactNode
  className?: string
}

// ─── Navigation Config ─────────────────────────────────────────────────────────

const guestNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Tentang', href: '/#tentang' },
  {
    label: 'Komunitas',
    children: [
      { label: 'Jadwal Ibadah', to: '/jadwal' },
      { label: 'Komisi & Bidang', href: '/#komisi' },
    ],
  },
  {
    label: 'Konten',
    children: [
      { label: 'Berita', to: '/berita' },
      { label: 'Artikel', to: '/artikel' },
      { label: 'Galeri', to: '/galeri' },
      { label: 'Renungan', href: '/#artikel' },
    ],
  },
]

const memberNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Tentang', href: '/#tentang' },
  {
    label: 'Komunitas',
    children: [
      { label: 'Jadwal Ibadah', to: '/jadwal' },
      { label: 'Komisi & Bidang', href: '/#komisi' },
    ],
  },
  {
    label: 'Konten',
    children: [
      { label: 'Berita', to: '/berita' },
      { label: 'Artikel', to: '/artikel' },
      { label: 'Galeri', to: '/galeri' },
      { label: 'Renungan', href: '/#artikel' },
    ],
  },
  {
    label: 'Member',
    children: [
      { label: 'Profil Saya', to: '/jemaat/profil' },
      { label: 'Laporan Keuangan', to: '/jemaat/keuangan' },
      { label: 'Logout', action: 'logout' },
    ],
  },
]

const adminNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Dashboard Admin', to: '/admin/dashboard' },
  { label: 'Logout', action: 'logout' },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

const NAV_ITEMS_FOOTER = [
  { label: 'Home', to: '/' },
  { label: 'Tentang', href: '/#tentang' },
  { label: 'Jadwal', to: '/jadwal' },
  { label: 'Komisi', href: '/#komisi' },
  { label: 'Berita', to: '/berita' },
  { label: 'Artikel', to: '/artikel' },
  { label: 'Galeri', to: '/galeri' },
  { label: 'Renungan', href: '/#artikel' },
  { label: 'Kontak', href: '/#kontak' },
]

// Handle smooth scroll for anchor links
function handleAnchorClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
  const hash = href.split('#')[1]
  if (hash && window.location.pathname === '/') {
    e.preventDefault()
    const el = document.getElementById(hash)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }
  // If not on landing page, normal navigation happens
}

// ─── Dropdown Animation ────────────────────────────────────────────────────

const dropdownKeyframes = `
@keyframes drop-fade-slide {
  from { opacity: 0; transform: translateY(-6px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
`

// ─── Dropdown Component ───────────────────────────────────────────────────────

function DropdownMenu({
  item,
  mobile,
  isOpen,
  onToggle,
  onItemClick,
  onLogout,
}: {
  item: NavItem
  mobile?: boolean
  isOpen: boolean
  onToggle: () => void
  onItemClick: () => void
  onLogout: () => void
}) {
  const location = useLocation()

  // Check if any child is active (for highlighting the dropdown label)
  // Only route-based items (to) get active state; anchor links (href) are ignored.
  const isChildActive = (child: NavItem) => {
    if (child.to) return location.pathname === child.to
    return false
  }
  const anyActive = item.children?.some(isChildActive) ?? false

  const renderChild = (child: NavItem, idx: number) => {
    const base = mobile
      ? 'block px-4 py-2.5 rounded-lg text-sm font-medium transition'
      : 'block px-4 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap'

    const active = isChildActive(child)
    const activeClass = active
      ? 'bg-indigo-600/20 text-indigo-300'
      : 'text-slate-400 hover:text-white hover:bg-slate-700'

    // Logout action
    if (child.action === 'logout') {
      return (
        <button
          key={idx}
          onClick={() => { onLogout(); onItemClick() }}
          className={`${base} ${activeClass} w-full text-left ${mobile ? '' : 'text-red-400 hover:text-red-300 hover:bg-red-500/10'}`}
        >
          🚪 {child.label}
        </button>
      )
    }

    // Anchor link
    if (child.href) {
      return (
        <a
          key={idx}
          href={child.href}
          onClick={e => { handleAnchorClick(e, child.href!); onItemClick() }}
          className={`${base} ${activeClass}`}
        >
          {child.label}
        </a>
      )
    }

    // Router link
    if (child.to) {
      return (
        <Link
          key={idx}
          to={child.to}
          onClick={onItemClick}
          className={`${base} ${activeClass}`}
        >
          {child.label}
        </Link>
      )
    }

    return null
  }

  // Visual state: open dropdown or any child active → highlighted
  const isHighlighted = isOpen || anyActive

  const labelClass = mobile
    ? 'flex items-center justify-between w-full px-4 py-3 rounded-xl text-base font-medium transition-all duration-150 text-slate-400 hover:text-white hover:bg-slate-800'
    : `flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150 whitespace-nowrap cursor-pointer ${
        isHighlighted
          ? 'bg-indigo-600/20 text-indigo-300'
          : 'text-slate-400 hover:text-white hover:bg-slate-800'
      }`

  return (
    <div className={mobile ? '' : 'relative'}>
      {/* Dropdown trigger label — click to toggle */}
      <button
        onClick={(e) => { e.stopPropagation(); onToggle() }}
        className={labelClass}
      >
        <span>{item.label}</span>
        <svg
          className={`w-3.5 h-3.5 transition-all duration-200 ${isHighlighted ? 'rotate-180 text-indigo-300' : 'text-slate-500 hover:text-white'}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown items with fade+slide animation */}
      {isOpen && (
        <div
          className={
            mobile
              ? 'pl-4 pb-1 space-y-0.5'
              : 'absolute top-full left-0 mt-1 min-w-[180px] bg-slate-900 border border-slate-700 rounded-xl shadow-xl shadow-black/30 py-2 z-50'
          }
          style={{
            animation: 'drop-fade-slide 0.15s ease-out',
          }}
        >
          {item.children?.map((child, idx) => renderChild(child, idx))}
        </div>
      )}
    </div>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function PublicLayout({ children, className = '' }: PublicLayoutProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null)

  const isAdmin = user && ['admin', 'superadmin', 'keuangan', 'audit'].includes(user.role)
  const nav = !user ? guestNav : isAdmin ? adminNav : memberNav

  // Close dropdown on click outside nav
  const navRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (activeDropdown === null) return
    const handleClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveDropdown(null)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [activeDropdown])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const isActive = (item: NavItem) => {
    // Only route-based items (to) get active state. Anchor links (href) never show active.
    if (item.to) return location.pathname === item.to
    return false
  }

  const closeMobile = () => setMobileOpen(false)

  const renderNavItem = (item: NavItem, idx: number, mobile = false) => {
    // Render dropdown if has children
    if (item.children) {
      return (
        <DropdownMenu
          key={idx}
          item={item}
          mobile={mobile}
          isOpen={activeDropdown === idx}
          onToggle={() => setActiveDropdown(activeDropdown === idx ? null : idx)}
          onItemClick={closeMobile}
          onLogout={handleLogout}
        />
      )
    }

    // Regular items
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
          onClick={() => { handleLogout(); closeMobile() }}
          className={`${base} ${activeClass} text-left w-full ${mobile ? '' : 'text-red-400 hover:text-red-300 hover:bg-red-500/10'}`}
        >
          🚪 {item.label}
        </button>
      )
    }

    // Anchor link (scroll to section on landing page)
    if (item.href) {
      return (
        <a
          key={idx}
          href={item.href}
          onClick={e => { handleAnchorClick(e, item.href!); closeMobile() }}
          className={`${base} ${activeClass} inline-block`}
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
          onClick={closeMobile}
          className={`${base} ${activeClass} inline-block`}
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

      <style>{dropdownKeyframes}</style>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* NAVBAR                                                               */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <nav className="relative z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md sticky top-0" ref={navRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
          {/* Left: Logo — always goes to "/" */}
          <Link to="/" className="flex items-center gap-3 flex-shrink-0" onClick={closeMobile}>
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

          {/* Center: Desktop Nav Links — flex-1 fills space, justify-center centers items */}
          <div className="hidden lg:flex flex-1 items-center justify-center gap-1">
            {nav.map((item, idx) => renderNavItem(item, idx, false))}
          </div>

          {/* Right: Login/Avatar + Mobile hamburger */}
          <div className="flex items-center gap-3 flex-shrink-0 ml-auto lg:ml-0">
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
              onClick={() => { setMobileOpen(o => !o); setActiveDropdown(null) }}
              className="lg:hidden w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition"
              aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            >
              {mobileOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile Menu — accordion style */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-800 bg-slate-950/98 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-4 py-4 space-y-1 max-h-[70vh] overflow-y-auto">
              {nav.map((item, idx) => renderNavItem(item, idx, true))}

              {/* Mobile bottom section: login for guests */}
              {!user && (
                <div className="pt-3">
                  <Link
                    to="/login"
                    onClick={closeMobile}
                    className="block w-full text-center px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-base transition shadow-lg shadow-indigo-600/20"
                  >
                    Masuk
                  </Link>
                </div>
              )}

              {/* Mobile user info for non-admin members */}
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
                {NAV_ITEMS_FOOTER.map((item, idx) => {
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
