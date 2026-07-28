import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Shield, User, Wallet, LayoutDashboard, LogOut, ChevronDown } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

interface NavbarProps {
  settings?: {
    nama_gereja?: string
    logo?: string | null
  } | null
}

export default function Navbar({ settings }: NavbarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fn = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(window.scrollY / max, 1) : 0)
      setScrolled(window.scrollY > 48)
    }
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    await logout()
    setOpen(false)
    setDropdownOpen(false)
    navigate('/')
  }

  const isAdmin = user?.role === 'admin'
  const initial = user?.name?.charAt(0).toUpperCase() || '?'
  const firstName = user?.name?.split(' ')[0] || user?.name || ''

  const links = [
    { name: 'Beranda', href: '/' },
    { name: 'Tentang', href: '/#about' },
    { name: 'Komisi', href: '/#ministry' },
    { name: 'Jadwal', href: '/#schedule' },
    { name: 'Berita', href: '/#news' },
    { name: 'Galeri', href: '/#gallery' },
    { name: 'Renungan', href: '/#articles' },
    { name: 'Kontak', href: '/#contact' },
  ]

  return (
    <>
      <motion.header
        initial={{ y: -72, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-white/97 backdrop-blur-2xl border-b border-ivory-200 shadow-[0_1px_24px_rgba(18,18,17,0.06)] py-3'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-12 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-3.5 group shrink-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-400 ${
                scrolled
                  ? 'bg-ink-950 shadow-md'
                  : 'bg-white/12 border border-white/18 backdrop-blur-sm'
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
                <path d="M9 1v16M1 9h16" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
              </svg>
            </div>
            <div className="leading-none">
              <div className={`font-display font-semibold text-[1.05rem] leading-none tracking-tight transition-colors ${
                scrolled ? 'text-ink-950' : 'text-white'
              }`}>
                DSCM Batu
              </div>
              <div className={`font-sans text-[8.5px] tracking-[0.32em] uppercase font-bold mt-[4px] transition-colors ${
                scrolled ? 'text-gold-600' : 'text-gold-300'
              }`}>
                Gereja Kristen
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {links.map(l => (
              <a
                key={l.name}
                href={l.href}
                className={`nav-link px-3 py-2 text-[13px] font-sans font-medium transition-colors duration-200 ${
                  scrolled
                    ? 'text-ink-600 hover:text-ink-950'
                    : 'text-white/78 hover:text-white'
                }`}
              >
                {l.name}
              </a>
            ))}

            {user ? (
              /* ── Avatar Identity + Dropdown ───────────────────────── */
              <div className="relative ml-2" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(prev => !prev)}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all duration-200 group ${
                    dropdownOpen
                      ? scrolled
                        ? 'bg-ivory-200'
                        : 'bg-white/12'
                      : scrolled
                        ? 'hover:bg-ivory-200'
                        : 'hover:bg-white/10'
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-[0_2px_8px_rgba(202,145,24,0.2)] transition-all duration-300 ${
                      dropdownOpen ? 'scale-105 ring-2 ring-gold-500 ring-offset-2 ring-offset-transparent' : 'group-hover:scale-105'
                    }`}
                    style={{
                      background: 'linear-gradient(138deg, #CA9118, #A66E12)',
                    }}
                  >
                    {initial}
                  </div>

                  {/* Name + Role */}
                  <div className="text-left leading-tight min-w-0 max-w-[100px]">
                    <div className={`font-sans text-[13px] font-semibold truncate transition-colors ${
                      scrolled ? 'text-ink-950' : 'text-white'
                    }`}>
                      {firstName}
                    </div>
                    <div className={`font-sans text-[9px] font-bold uppercase tracking-wider transition-colors ${
                      scrolled ? 'text-gold-600' : 'text-gold-300'
                    }`}>
                      {isAdmin ? 'Administrator' : 'Jemaat'}
                    </div>
                  </div>

                  {/* Chevron */}
                  <ChevronDown
                    size={14}
                    className={`transition-all duration-200 ${
                      dropdownOpen ? 'rotate-180' : ''
                    } ${scrolled ? 'text-ink-400' : 'text-white/60'}`}
                  />
                </button>

                {/* ── Dropdown ───────────────────────────────────── */}
                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.96 }}
                      transition={{ duration: 0.2, ease }}
                      className={`absolute right-0 mt-2 w-56 rounded-2xl overflow-hidden shadow-xl ${
                        scrolled
                          ? 'bg-white border border-ivory-200 shadow-[0_8px_32px_rgba(18,18,17,0.1)]'
                          : 'bg-ink-950/95 backdrop-blur-xl border border-white/10'
                      }`}
                    >
                      {/* User info header */}
                      <div className={`px-4 py-3.5 border-b ${
                        scrolled ? 'border-ivory-200' : 'border-white/8'
                      }`}>
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                            style={{
                              background: 'linear-gradient(138deg, #CA9118, #A66E12)',
                            }}
                          >
                            {initial}
                          </div>
                          <div className="min-w-0">
                            <p className={`font-sans font-semibold text-sm truncate ${
                              scrolled ? 'text-ink-950' : 'text-white'
                            }`}>
                              {user?.name}
                            </p>
                            <p className={`text-[10px] font-bold uppercase tracking-wider ${
                              scrolled ? 'text-gold-600' : 'text-gold-300'
                            }`}>
                              {isAdmin ? 'Administrator' : 'Jemaat'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Menu items */}
                      <div className="py-1.5">
                        {isAdmin ? (
                          <Link
                            to="/admin/dashboard"
                            onClick={() => setDropdownOpen(false)}
                            className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${
                              scrolled
                                ? 'text-ink-600 hover:text-gold-700 hover:bg-gold-50'
                                : 'text-white/65 hover:text-white hover:bg-white/8'
                            }`}
                          >
                            <LayoutDashboard size={15} />
                            Dashboard Admin
                          </Link>
                        ) : (
                          <>
                            <Link
                              to="/jemaat/profil"
                              onClick={() => setDropdownOpen(false)}
                              className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${
                                scrolled
                                  ? 'text-ink-600 hover:text-gold-700 hover:bg-gold-50'
                                  : 'text-white/65 hover:text-white hover:bg-white/8'
                              }`}
                            >
                              <User size={15} />
                              Profil Saya
                            </Link>
                            <Link
                              to="/jemaat/keuangan"
                              onClick={() => setDropdownOpen(false)}
                              className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${
                                scrolled
                                  ? 'text-ink-600 hover:text-gold-700 hover:bg-gold-50'
                                  : 'text-white/65 hover:text-white hover:bg-white/8'
                              }`}
                            >
                              <Wallet size={15} />
                              Laporan Keuangan
                            </Link>
                          </>
                        )}
                      </div>

                      {/* Logout */}
                      <div className={`border-t py-1.5 ${
                        scrolled ? 'border-ivory-200' : 'border-white/8'
                      }`}>
                        <button
                          onClick={handleLogout}
                          className={`flex items-center gap-3 w-full px-4 py-2.5 text-sm font-medium transition-colors ${
                            scrolled
                              ? 'text-ink-600 hover:text-red-600 hover:bg-red-50'
                              : 'text-white/65 hover:text-red-400 hover:bg-white/8'
                          }`}
                        >
                          <LogOut size={15} />
                          Keluar
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className={`flex items-center gap-2 font-sans font-bold text-[13px] px-5 py-2.5 rounded-xl transition-all duration-300 ${
                  scrolled
                    ? 'bg-ink-950 text-white hover:bg-gold-700'
                    : 'bg-white/10 text-white border border-white/20 hover:bg-white/18 backdrop-blur-sm'
                }`}
              >
                <Shield size={13} /> Masuk
              </Link>
            )}
          </nav>

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen(!open)}
            className={`lg:hidden p-2.5 rounded-xl transition-colors ${
              scrolled ? 'text-ink-950 hover:bg-ivory-200' : 'text-white hover:bg-white/10'
            }`}
            aria-label="Menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Reading progress */}
        <div className="absolute bottom-0 left-0 right-0 h-[1.5px] overflow-hidden">
          <motion.div
            className="h-full"
            style={{
              width: `${progress * 100}%`,
              background: 'linear-gradient(to right, #CA9118, #EDBC22)',
            }}
          />
        </div>
      </motion.header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div
              className="absolute inset-0 bg-ink-950/92 backdrop-blur-2xl"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -24, opacity: 0 }}
              transition={{ duration: 0.3, ease }}
              className="absolute top-0 left-0 right-0 bg-ink-950 border-b border-white/5 pt-24 pb-8 px-6"
            >
              {/* Mobile user identity (always shown if logged in) */}
              {user && (
                <div className="flex items-center gap-3 mb-6 pb-6 border-b border-white/8">
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                    style={{
                      background: 'linear-gradient(138deg, #CA9118, #A66E12)',
                    }}
                  >
                    {initial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-white font-semibold text-sm truncate">{user.name}</p>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-gold-500/15 text-gold-300 border border-gold-500/20">
                        {isAdmin ? 'Administrator' : 'Jemaat'}
                      </span>
                    </div>
                    <p className="text-white/50 text-xs mt-0.5 truncate">{user.email}</p>
                  </div>
                </div>
              )}

              {/* Nav links */}
              <div className="space-y-0.5 mb-8">
                {links.map((l, i) => (
                  <motion.a
                    key={l.name}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    initial={{ x: -16, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.04 * i, ease }}
                    className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-white/62 hover:text-white hover:bg-white/5 transition-all font-sans text-[15px]"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-500 shrink-0" />
                    {l.name}
                  </motion.a>
                ))}
              </div>

              {/* Role-based menu (mobile) */}
              {user && (
                <div className="space-y-1 mb-4 pb-4 border-b border-white/8">
                  {isAdmin ? (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 w-full px-4 py-3.5 rounded-xl text-white/62 hover:text-white hover:bg-white/5 transition-all font-sans text-[15px]"
                    >
                      <LayoutDashboard size={16} />
                      Dashboard Admin
                    </Link>
                  ) : (
                    <>
                      <Link
                        to="/jemaat/profil"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 w-full px-4 py-3.5 rounded-xl text-white/62 hover:text-white hover:bg-white/5 transition-all font-sans text-[15px]"
                      >
                        <User size={16} />
                        Profil Saya
                      </Link>
                      <Link
                        to="/jemaat/keuangan"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 w-full px-4 py-3.5 rounded-xl text-white/62 hover:text-white hover:bg-white/5 transition-all font-sans text-[15px]"
                      >
                        <Wallet size={16} />
                        Laporan Keuangan
                      </Link>
                    </>
                  )}
                </div>
              )}

              {/* Action button */}
              {user ? (
                <button
                  onClick={handleLogout}
                  className="btn-primary w-full justify-center py-4 rounded-2xl"
                >
                  <LogOut size={16} /> Keluar
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="btn-primary w-full justify-center py-4 rounded-2xl"
                >
                  <Shield size={16} /> Masuk
                </Link>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
