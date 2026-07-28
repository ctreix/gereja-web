import { type MouseEvent } from 'react'
import type { NavigateFunction } from 'react-router-dom'

/**
 * Format angka ke format Rupiah (IDR).
 * Contoh: 150000000 → "Rp 150.000.000"
 */
export const formatRupiah = (val: number): string =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(val)

/** Tinggi navbar sticky (px) — digunakan sebagai offset scroll */
const NAVBAR_OFFSET = 80

/**
 * Smooth scroll ke section landing page (hanya untuk CTA di dalam landing).
 * - Jika hash kosong → scroll ke atas (Home).
 * - Jika hash berisi ID section → scroll dengan offset navbar.
 * - Jika tidak di halaman utama (/) → biarkan navigasi browser default.
 */
export function scrollToSection(e: MouseEvent<HTMLAnchorElement>, hash: string) {
  if (window.location.pathname !== '/') return

  e.preventDefault()

  if (!hash) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }

  const el = document.getElementById(hash)
  if (el) {
    const top = el.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET
    window.scrollTo({ top, behavior: 'smooth' })
  }
}

/**
 * SATU helper untuk navigasi navbar.
 * Semua menu wajib memakai fungsi ini.
 *
 * - Jika user di landing → smooth scroll ke sectionId.
 * - Jika user di halaman lain → navigate("/") dengan state.scrollTo agar
 *   WelcomePage otomatis scroll setelah mount.
 *
 * @returns true jika aksi selesai, false jika element belum tersedia (pemanggil
 *          bisa fallback ke MutationObserver).
 */
export function navigateToSection(
  sectionId: string,
  navigate: NavigateFunction,
  isLanding: boolean,
): boolean {
  if (isLanding) {
    if (!sectionId) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return true
    }

    const el = document.getElementById(sectionId)
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET
      window.scrollTo({ top, behavior: 'smooth' })
      return true
    }

    // Element belum ada di DOM → caller perlu fallback
    return false
  }

  // Dari halaman lain → navigate ke landing + state scroll
  navigate('/', { state: sectionId ? { scrollTo: sectionId } : undefined })
  return true
}
