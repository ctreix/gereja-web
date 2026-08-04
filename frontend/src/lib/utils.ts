

/**
 * API base URL — digunakan sebagai basis untuk membentuk URL gambar
 * apabila backend mengembalikan path relatif (bukan full URL).
 * Development localhost-only: path relatif dilayani langsung via proxy Vite.
 */
const API_BASE_URL = ''

/**
 * SATU helper untuk semua URL gambar di aplikasi ini.
 *
 * Aturan:
 * 1. Jika `url` null/undefined/kosong → return null (biarkan komponen
 *    menentukan placeholder masing-masing, misal gradient atau emoji).
 * 2. Jika `url` sudah full URL (http/https/data:) → return apa adanya.
 * 3. Jika `url` berupa path relatif → prepend API_BASE_URL agar
 *    gambar bisa di-load dari server yang sama dengan API.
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

const NAVBAR_HEIGHT = 88 // 80px navbar + 8px safety margin

/**
 * Scroll ke target section dengan offset navbar.
 * SATU-SATUNYA fungsi scroll — semua komponen WAJIB menggunakan ini.
 */
export function scrollToSectionEl(targetId: string): boolean {
  if (!targetId) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return true
  }

  const el = document.getElementById(targetId)
  if (!el) return false

  const top = el.getBoundingClientRect().top + window.scrollY - NAVBAR_HEIGHT
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  return true
}

