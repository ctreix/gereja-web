import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useLandingNavigation } from '@/hooks/useLandingNavigation'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

/**
 * SATU handler untuk semua klik di navbar (desktop + mobile).
 * - Di landing → e.preventDefault() + scrollToAndActivate (Langsung active + smooth scroll)
 * - Di page lain → biarkan <Link to="/"> navigate, ScrollToTop handle scroll via state
 * - Menu selalu ditutup setelah klik
 */
function handleNavLinkClick(e: React.MouseEvent, sectionId: string, isLanding: boolean, closeMenu: () => void, scrollToAndActivate: (sectionId: string) => void) {
  closeMenu()
  if (isLanding) {
    e.preventDefault()
    scrollToAndActivate(sectionId)
  }
  // Jika tidak di landing: <Link to="/" state={{ scrollTo: sectionId }}> akan navigate
  // ScrollToTop membaca state.scrollTo dan scroll ke section setelah mount
}

export default function PublicNavbar() {
  const { links, isLanding, scrolled, isActive, scrollToAndActivate } = useLandingNavigation()
  const [open, setOpen] = useState(false)
  const closeMenu = () => setOpen(false)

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
          {/* Logo — selalu navigate ke landing */}
          <Link
            to="/"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3.5 group shrink-0"
          >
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

          {/* Desktop Nav — SEMUA link scroll ke section di landing */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {links.map(link => {
              const active = isActive(link)
              return (
                <Link
                  key={link.name}
                  to="/"
                  state={{ scrollTo: link.sectionId }}
                  onClick={(e: React.MouseEvent) => handleNavLinkClick(e, link.sectionId, isLanding, closeMenu, scrollToAndActivate)}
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
                  {link.name}
                </Link>
              )
            })}
          </nav>

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen(!open)}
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
              {/* Nav links — mobile — SEMUA scroll, tidak ada route */}
              <div className="space-y-0.5 mb-8">
                {links.map((link, i) => {
                  const active = isActive(link)
                  return (
                    <motion.div
                      key={link.name}
                      initial={{ x: -16, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.04 * i, ease }}
                    >
                      <Link
                        to="/"
                        state={{ scrollTo: link.sectionId }}
                        onClick={(e: React.MouseEvent) => handleNavLinkClick(e, link.sectionId, isLanding, closeMenu, scrollToAndActivate)}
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
                        {link.name}
                      </Link>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
