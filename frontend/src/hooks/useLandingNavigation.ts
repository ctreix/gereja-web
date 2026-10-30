import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { scrollToSectionEl } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface NavLink {
  /** Nama yang ditampilkan (contoh: "Home", "Komisi", "Laporan Keuangan") */
  name: string
  /** ID section di landing page — untuk scroll. Tidak ada link yang murni route. */
  sectionId: string
  /** Opsional: link ke HALAMAN lain (bukan scroll section), mis. Event → /berita?jenis=event (revisi 2026-10-28) */
  to?: string
}

// ─── MASTER LINK DEFINITIONS — SATU-SATUNYA SUMBER KEBENARAN ────────────────

/**
 * Aturan Navigasi:
 *
 * SEMUA link di navbar/footer/explore → SCROLL ke section di landing page.
 * TIDAK ADA navigasi ke halaman terpisah dari navbar.
 *
 * - Home              → scroll ke Hero (`#home`)
 * - Berita            → scroll ke News (`#berita`) — dipindah ke atas Tentang Kami (revisi klien 2026-10-16)
 * - Event             → HALAMAN /berita?jenis=event (berita jenis Event: KKR, Natal, dll — revisi 2026-10-28)
 * - Tentang Kami      → scroll ke About (`#tentang`) — menampilkan info gereja, visi, misi, tim pelayan
 * - Jadwal Gereja     → scroll ke Schedule (`#jadwal`) — ibadah & kegiatan komisi
 * - Komisi            → scroll ke Ministry (`#komisi`)
 * - Bidang  → scroll ke BidangSection (`#bidang`)
 * - Galeri            → scroll ke Gallery (`#galeri`)
 * - Laporan Keuangan  → scroll ke FinancePreview (`#laporan-keuangan`)
 * - Kontak            → scroll ke LocationContact (`#kontak`)
 */

/**
 * Links untuk Navbar, Mobile Menu, dan Hero CTA.
 */
export const NAV_LINKS: NavLink[] = [
  { name: 'Home',              sectionId: 'home' },
  { name: 'Berita',            sectionId: 'berita' },
  { name: 'Event',             sectionId: '', to: '/berita?jenis=event' },
  { name: 'Tentang Kami',      sectionId: 'tentang' },
  { name: 'Jadwal Gereja',     sectionId: 'jadwal' },
  { name: 'Komisi',            sectionId: 'komisi' },
  { name: 'Bidang',            sectionId: 'bidang' },
  { name: 'Galeri',            sectionId: 'galeri' },
  { name: 'Laporan Keuangan',  sectionId: 'laporan-keuangan' },
  { name: 'Kontak',            sectionId: 'kontak' },
]

/**
 * Links untuk Footer Navigasi — sama dengan NAV_LINKS, semuanya scroll section.
 */
export const FOOTER_LINKS: NavLink[] = [
  { name: 'Home',              sectionId: 'home' },
  { name: 'Berita',            sectionId: 'berita' },
  { name: 'Event',             sectionId: '', to: '/berita?jenis=event' },
  { name: 'Tentang Kami',      sectionId: 'tentang' },
  { name: 'Jadwal Gereja',     sectionId: 'jadwal' },
  { name: 'Komisi',            sectionId: 'komisi' },
  { name: 'Bidang',            sectionId: 'bidang' },
  { name: 'Galeri',            sectionId: 'galeri' },
  { name: 'Laporan Keuangan',  sectionId: 'laporan-keuangan' },
]

/**
 * Links untuk ExploreNav — komponen navigasi bawah halaman.
 */
export const EXPLORE_LINKS: NavLink[] = [
  { name: 'Beranda',             sectionId: 'home' },
  { name: 'Berita',               sectionId: 'berita' },
  { name: 'Event',             sectionId: '', to: '/berita?jenis=event' },
  { name: 'Tentang Kami',        sectionId: 'tentang' },
  { name: 'Jadwal Gereja',        sectionId: 'jadwal' },
  { name: 'Komisi',               sectionId: 'komisi' },
  { name: 'Bidang',               sectionId: 'bidang' },
  { name: 'Galeri',               sectionId: 'galeri' },
  { name: 'Laporan Keuangan',     sectionId: 'laporan-keuangan' },
]

// ─── HOOK ────────────────────────────────────────────────────────────────────

export function useLandingNavigation() {
  const navigate = useNavigate()
  const location = useLocation()
  const isLanding = location.pathname === '/'
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('')

  // Track intersection ratios across ALL sections — IntersectionObserver only fires
  // entries for sections that CROSS the threshold, so we need a persistent map.
  const ratioMapRef = useRef<Map<string, number>>(new Map())

  // Timestamp klik terakhir — mencegah IntersectionObserver override saat scroll animasi.
  // Saat user klik navbar, scrollToAndActivate() set timestamp ini.
  // Observer callback akan skip jika manual activation masih dalam batas waktu (~600ms).
  const lastManualActivationRef = useRef<number>(0)

  // ── Scroll spy & IntersectionObserver ────────────────────────────────────
  useEffect(() => {
    setScrolled(window.scrollY > 48)

    if (!isLanding) {
      setActiveSection('')
      ratioMapRef.current.clear()
      return
    }

    // Section IDs yang diamati — semua link punya sectionId, deduplicate
    const sectionIds = [...new Set(NAV_LINKS.filter(l => !l.to).map(l => l.sectionId))]
    const navbarHeight = 88

    // Init ratio map
    const map = ratioMapRef.current
    for (const id of sectionIds) {
      if (!map.has(id)) map.set(id, 0)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        // Skip observer updates during manual scroll animation (~600ms setelah klik)
        // Mencegah observer override activeSection kembali ke section LAMA
        // saat user baru saja klik navbar dan scroll animasi sedang berjalan.
        if (Date.now() - lastManualActivationRef.current < 600) {
          // Tetap update ratio map agar data tetap akurat saat guard selesai
          for (const entry of entries) {
            map.set(entry.target.id, entry.intersectionRatio)
          }
          return
        }

        // 1. Update ratio map with latest intersection data
        for (const entry of entries) {
          map.set(entry.target.id, entry.intersectionRatio)
        }

        // 2. Find the section with the HIGHEST intersection ratio
        //    = MOST DOMINANT in viewport
        let bestId = ''
        let bestRatio = 0
        for (const [id, ratio] of map) {
          if (ratio > bestRatio) {
            bestRatio = ratio
            bestId = id
          }
        }

        // 3. Only activate if the dominant section crosses the 35% threshold
        //    (prevents flickering when a section is barely visible)
        if (bestRatio >= 0.35) {
          setActiveSection(bestId)
        }
      },
      {
        // rootMargin: exclude navbar area from top so sections "behind" navbar
        // don't accidentally trigger active state
        rootMargin: `-${navbarHeight}px 0px -40% 0px`,
        // threshold: fire at 0 (enter/exit) and 0.35 (dominant threshold)
        threshold: [0, 0.35],
      },
    )

    // Observe all section elements
    for (const id of sectionIds) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }

    const onScroll = () => setScrolled(window.scrollY > 48)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      map.clear()
      window.removeEventListener('scroll', onScroll)
    }
  }, [isLanding])

  // ── Immediate Activation on Click ────────────────────────────────────────

  /**
   * Scroll ke section + langsung aktifkan highlight.
   *
   * Kenapa ini penting?
   * Tanpa ini, saat user klik navbar:
   * 1. scrollToSectionEl() mulai scroll animation (~500ms)
   * 2. IntersectionObserver hanya fire SETELAH scroll selesai
   * 3. activeSection masih berisi OLD section selama 500ms
   * 4. Highlight stuck di section sebelumnya → TERLAMBAT
   *
   * Dengan scrollToAndActivate():
   * 1. setActiveSection(targetId) → highlight LANGSUNG berubah
   * 2. scrollToSectionEl(targetId) → scroll dimulai
   * 3. IntersectionObserver akan confirm setelah scroll selesai
   * → HIGHLIGHT BERUBAH SINKRON DENGAN KLIK
   */
  const scrollToAndActivate = useCallback((sectionId: string) => {
    lastManualActivationRef.current = Date.now()
    setActiveSection(sectionId)
    scrollToSectionEl(sectionId)
  }, [])

  // ── Unified Navigation Handler ──────────────────────────────────────────

  /**
   * SATU handler untuk navigasi SEMUA link publik.
   *
   * - Di landing → scrollToAndActivate (immediate activation + scroll)
   * - Di page lain → navigate ke landing dengan state scrollTo, ScrollToTop handle scroll
   */
  const handleNavigation = useCallback(
    (link: NavLink) => {
      if (isLanding) {
        scrollToAndActivate(link.sectionId)
        return
      }
      navigate('/', { state: { scrollTo: link.sectionId } })
    },
    [navigate, isLanding, scrollToAndActivate],
  )

  // ── Active Link Detection ────────────────────────────────────────────────
  const isActive = useCallback(
    (link: NavLink): boolean => {
      if (link.to) return location.pathname + location.search === link.to
      if (isLanding) return activeSection === link.sectionId
      return false // di page lain, tidak ada link section yang aktif
    },
    [isLanding, activeSection, location.pathname, location.search],
  )

  return {
    links: NAV_LINKS,
    footerLinks: FOOTER_LINKS,
    exploreLinks: EXPLORE_LINKS,
    isLanding,
    scrolled,
    activeSection,
    handleNavigation,
    isActive,
    scrollToAndActivate,
  }
}
