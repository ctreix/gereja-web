import { type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { useLandingNavigation } from '@/hooks/useLandingNavigation'
import { scrollToSectionEl } from '@/lib/utils'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

/**
 * Handler klik ExploreNav.
 * - Di landing → e.preventDefault + scrollToSectionEl
 * - Di page lain → <Link to="/" state={{ scrollTo }}> navigate, ScrollToTop handle scroll
 */
function handleExploreClick(e: MouseEvent<HTMLAnchorElement>, sectionId: string, isLanding: boolean) {
  if (isLanding) {
    e.preventDefault()
    scrollToSectionEl(sectionId)
  }
}

export default function ExploreNav() {
  const { exploreLinks, isLanding } = useLandingNavigation()

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease }}
      className="max-w-7xl mx-auto px-6 sm:px-12 pb-20"
    >
      <div className="bg-white border border-ivory-200 rounded-3xl p-10 md:p-12 text-center">
        <h3 className="font-display font-bold text-ink-950 text-2xl mb-2">
          Jelajahi Halaman Lain
        </h3>
        <p className="font-sans text-ink-400 text-sm mb-8 max-w-md mx-auto leading-relaxed">
          Temukan informasi lengkap seputar kegiatan dan pelayanan di Gereja DSCM Batu.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {exploreLinks.map(l => (
            <Link
              key={l.name}
              to={l.to ?? '/'}
              state={l.to ? undefined : { scrollTo: l.sectionId }}
              onClick={(e: MouseEvent<HTMLAnchorElement>) => { if (!l.to) handleExploreClick(e, l.sectionId, isLanding) }}
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-ivory-100 hover:bg-gold-50 text-ink-600 hover:text-gold-700 font-sans text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5"
            >
              {l.name}
              {l.sectionId !== 'home' && <ChevronRight size={13} />}
            </Link>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
