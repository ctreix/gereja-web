import { useState, useEffect, useRef, type MouseEvent } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Shield, LayoutDashboard, LogOut, ChevronDown } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { navigateToSection } from '@/lib/utils'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

interface NavLink {
  name: string
  /** ID dari section di Landing Page. '' berarti Home (scroll ke atas). */
  sectionId: string
  /**
   * Route untuk active state di halaman lain.
   * Kosong untuk section-only links (Home, Tentang, Kontak) — tidak pernah aktif di page lain.
   */
  route: string
}

const links: NavLink[] = [
  { name: 'Home',             sectionId: '',                 route: '' },
  { name: 'Tentang',          sectionId: 'tentang',          route: '' },
  { name: 'Jadwal Ibadah',    sectionId: 'jadwal',           route: '/jadwal' },
  { name: 'Komisi',           sectionId: 'komisi',           route: '/komisi' },
  { name: 'Berita',           sectionId: 'berita',           route: '/berita' },
  { name: 'Renungan',         sectionId: 'renungan',         route: '/renungan' },
  { name: 'Galeri',           sectionId: 'galeri',           route: '/galeri' },
  { name: 'Laporan Keuangan', sectionId: 'laporan-keuangan', route: '/laporan-keuangan' },
  { name: 'Kontak',           sectionId: 'kontak',           route: '' },
]

export default function PublicNavbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('')
  const observerRef = useRef<IntersectionObserver | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const isLanding = location.pathname === '/'

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 48)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside as any)
    return () => document.removeEventListener('mousedown', handleClickOutside as any)
  }, [])

  // IntersectionObserver: active section detection (only on landing)
  useEffect(() => {
    if (!isLanding) {
      setActiveSection('')
      observerRef.current?.disconnect()
      observerRef.current = null
      return
    }

    const sectionIds = links.filter(l => l.sectionId).map(l => l.sectionId)
    const elements = sectionIds
      .map(id => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    observerRef.current?.disconnect()

    const visibleMap = new Map<string, IntersectionObserverEntry>()

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) visibleMap.set(entry.target.id, entry)
          else visibleMap.delete(entry.target.id)
        })

        if (visibleMap.size > 0) {
          const sorted = Array.from(visibleMap.values()).sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          )
          setActiveSection(sorted[0].target.id)
        } else if (window.scrollY < 100) {
          setActiveSection('')
        }
      },
      { rootMargin: '-80px 0px -40% 0px', threshold: 0 }
    )

    elements.forEach(el => observerRef.current?.observe(el))

    return () => {
      observerRef.current?.disconnect()
      observerRef.current = null
    }
  }, [isLanding])

  const handleLogout = async () => {
    await logout()
    setOpen(false)
    setDropdownOpen(false)
    navigate('/')
  }

  const isAdmin = user?.role === 'admin'
  const initial = user?.name?.charAt(0).toUpperCase() || '?'

  /**
   * Active state:
   * - Landing → berdasarkan IntersectionObserver (section terlihat).
   * - Halaman lain → berdasarkan route (pathname cocok).
   *   Section-only links (Home, Tentang, Kontak) tidak pernah aktif di page lain.
   */
  const isLinkActive = (link: NavLink): boolean => {
    if (isLanding) return activeSection === link.sectionId
    if (!link.route) return false
    return location.pathname === link.route || location.pathname.startsWith(link.route + '/')
  }

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement>, link: NavLink) => {
    e.preventDefault()

    if (isLanding) setActiveSection(link.sectionId)

    // Section selalu di DOM — scroll langsung berhasil
    navigateToSection(link.sectionId, navigate, isLanding)

    setOpen(false)
    setDropdownOpen(false)
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isLanding && !scrolled
            ? 'bg-transparent py-5'
            : 'bg-white/97 backdrop-blur-2xl border-b border-ivory-200 shadow-[0_1px_24px_rgba(18,18,17,0.06)] py-3'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-12 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" onClick={() => { setOpen(false); setDropdownOpen(false) }} className="flex items-center gap-3.5 group shrink-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-400 ${
                isLanding && !scrolled
                  ? 'bg-white/12 border border-white/18 backdrop-blur-sm'
                  : 'bg-ink-950 shadow-md'
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
                <path d="M9 1v16M1 9h16" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
              </svg>
            </div>
            <div className="leading-none">
              <div className={`font-display font-semibold text-[1.05rem] leading-none tracking-tight transition-colors ${
                isLanding && !scrolled ? 'text-white' : 'text-ink-950'
              }`}>
                DSCM Batu
              </div>
              <div className={`font-sans text-[8.5px] tracking-[0.32em] uppercase font-bold mt-[4px] transition-colors ${
                isLanding && !scrolled ? 'text-gold-300' : 'text-gold-600'
              }`}>
                Gereja Kristen
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {links.map(l => {
              const active = isLinkActive(l)
              return (
                <a
                  key={l.name}
                  href={l.sectionId ? '/#' + l.sectionId : '/'}
                  onClick={(e: MouseEvent<HTMLAnchorElement>) => handleNavClick(e, l)}
                  className={`nav-link px-3 py-2 text-[13px] font-sans transition-colors duration-200 ${
                    active
                      ? isLanding && !scrolled
                        ? 'text-gold-300 font-semibold !after:w-full'
                        : 'text-gold-700 font-semibold !after:w-full'
                      : isLanding && !scrolled
                        ? 'text-white/78 hover:text-white font-medium'
                        : 'text-ink-600 hover:text-ink-950 font-medium'
                  }`}
                >
                  {l.name}
                </a>
              )
            })}

            {user ? (
              <div className="relative ml-3" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all duration-200 group ${
                    isLanding && !scrolled ? 'hover:bg-white/10' : 'hover:bg-ivory-200'
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-[0_2px_8px_rgba(202,145,24,0.2)] group-hover:scale-105 transition-all duration-300"
                    style={{ background: 'linear-gradient(138deg, #CA9118, #A66E12)' }}
                  >
                    {initial}
                  </div>
                  <ChevronDown
                    size={12}
                    className={`transition-transform duration-200 ${
                      dropdownOpen ? 'rotate-180' : ''
                    } ${isLanding && !scrolled ? 'text-white/50' : 'text-ink-400'}`}
                  />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.96 }}
                      transition={{ duration: 0.18, ease }}
                      className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-white border border-ivory-200 shadow-[0_12px_48px_rgba(18,18,17,0.10)] overflow-hidden"
                    >
                      <div className="px-5 py-4 border-b border-ivory-100">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"
                            style={{ background: 'linear-gradient(138deg, #CA9118, #A66E12)' }}
                          >
                            {initial}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-sans text-[13px] font-semibold text-ink-950 truncate">{user?.name}</p>
                            <p className="font-sans text-[10px] uppercase tracking-wider font-bold text-gold-600 mt-0.5">Administrator</p>
                          </div>
                        </div>
                      </div>

                      <div className="p-1.5">
                        <Link
                          to="/admin/dashboard"
                          onClick={() => { setDropdownOpen(false); setOpen(false) }}
                          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-[13px] font-sans font-medium text-ink-600 hover:text-gold-700 hover:bg-gold-50 transition-all duration-200"
                        >
                          <LayoutDashboard size={16} className="text-ink-400" />
                          Dashboard Admin
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-[13px] font-sans font-medium text-ink-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
                        >
                          <LogOut size={16} className="text-ink-400" />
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
                  isLanding && !scrolled
                    ? 'bg-white/10 text-white border border-white/20 hover:bg-white/18 backdrop-blur-sm'
                    : 'bg-ink-950 text-white hover:bg-gold-700'
                }`}
              >
                <Shield size={13} /> Masuk Admin
              </Link>
            )}
          </nav>

          {/* Mobile toggle */}
          <button
            onClick={() => { setOpen(!open); setDropdownOpen(false) }}
            className={`lg:hidden p-2.5 rounded-xl transition-colors ${
              isLanding && !scrolled ? 'text-white hover:bg-white/10' : 'text-ink-950 hover:bg-ivory-200'
            }`}
            aria-label="Menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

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
              {user && (
                <div className="flex items-center gap-3 mb-6 pb-6 border-b border-white/8">
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                    style={{ background: 'linear-gradient(138deg, #CA9118, #A66E12)' }}
                  >
                    {initial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-white font-semibold text-sm truncate">{user.name}</p>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-gold-500/15 text-gold-300 border border-gold-500/20">
                        Administrator
                      </span>
                    </div>
                    <p className="text-white/50 text-xs mt-0.5 truncate">{user.email}</p>
                  </div>
                </div>
              )}

              {/* Nav links — mobile */}
              <div className="space-y-0.5 mb-8">
                {links.map((l, i) => {
                  const active = isLinkActive(l)
                  return (
                    <motion.a
                      key={l.name}
                      href={l.sectionId ? '/#' + l.sectionId : '/'}
                      onClick={(e: MouseEvent<HTMLAnchorElement>) => handleNavClick(e, l)}
                      initial={{ x: -16, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.04 * i, ease }}
                      className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all font-sans text-[15px] ${
                        active
                          ? 'text-gold-300 bg-white/8 font-semibold'
                          : 'text-white/62 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <span className={`rounded-full shrink-0 transition-all ${
                        active
                          ? 'w-2.5 h-2.5 bg-gold-400'
                          : 'w-1.5 h-1.5 bg-gold-500/60'
                      }`} />
                      {l.name}
                    </motion.a>
                  )
                })}
              </div>

              {user ? (
                <>
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setOpen(false)}
                    className="btn-primary w-full justify-center py-4 rounded-2xl mb-3"
                  >
                    <LayoutDashboard size={16} /> Dashboard Admin
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="btn-ghost-dark w-full justify-center py-4 rounded-2xl"
                  >
                    <LogOut size={16} /> Keluar
                  </button>
                </>
              ) : (
                <div className="flex gap-3">
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="btn-primary flex-1 justify-center py-4 rounded-2xl"
                  >
                    <Shield size={16} /> Masuk Admin
                  </Link>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
