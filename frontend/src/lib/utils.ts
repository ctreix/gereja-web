import { type MouseEvent } from 'react'
import type { NavigateFunction } from 'react-router-dom'

/**
 * API base URL — digunakan sebagai basis untuk membentuk URL gambar
 * apabila backend mengembalikan path relatif (bukan full URL).
 */
const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/api\/?$/, '')

/**
 * SATU helper untuk semua URL gambar di aplikasi ini.
 *
 * Aturan:
 * 1. Jika `url` null/undefined/kosong → return null (biarkan komponen
 *    menentukan placeholder masing-masing, misal gradient atau emoji).
 * 2. Jika `url` sudah full URL (http/https/data:) → return apa adanya.
 * 3. Jika `url` berupa path relatif → prepend API_BASE_URL agar
 *    gambar bisa di-load dari server yang sama dengan API.
 *
 * Contoh:
 *   getImageUrl(null)                             → null
 *   getImageUrl('http://localhost:8000/storage/…') → http://localhost:8000/storage/…
 *   getImageUrl('/storage/renungan/abc.jpg')       → http://localhost:8000/storage/renungan/abc.jpg
 *   getImageUrl('storage/renungan/abc.jpg')        → http://localhost:8000/storage/renungan/abc.jpg
 */
export function getImageUrl(url: string | null | undefined): string | null {
  if (!url) return null
  // Sudah full URL atau base64 → langsung pakai
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url
  }
  // Path relatif → prepend base URL API (server yang sama melayani file)
  const clean = url.startsWith('/') ? url : `/${url}`
  return `${API_BASE_URL}${clean}`
}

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

/**
 * Smooth scroll ke section landing page (CTA buttons di dalam Hero, About).
 * - Gunakan CSS `scroll-margin-top` pada section untuk offset navbar.
 * - Jika hash kosong → scroll ke atas (Home).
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
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

/**
 * SATU helper untuk navigasi navbar.
 * Semua menu landing wajib memakai fungsi ini.
 *
 * - Gunakan CSS `scroll-margin-top` pada section untuk offset navbar,
 *   bukan perhitungan offset manual.
 * - Jika user di landing → scrollIntoView ke sectionId.
 * - Jika user di halaman lain → navigate("/") dengan state.scrollTo agar
 *   WelcomePage otomatis scroll setelah mount.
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
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return true
    }

    return false
  }

  // Dari halaman lain → navigate ke landing + state scroll
  navigate('/', { state: sectionId ? { scrollTo: sectionId } : undefined })
  return true
}
