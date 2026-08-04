/**
 * ─── Brand Identity — SINGLE SOURCE OF TRUTH ────────────────────────────────
 *
 * Branding gereja bersifat STATIS (per keputusan arsitektur):
 * diubah di source code, bukan via CMS.
 *
 * Semua komponen yang menampilkan nama gereja, URL, atau deskripsi brand
 * WAJIB mengimpor dari file ini. Jangan menulis literal "Gereja DSCM Batu"
 * langsung di komponen.
 */
export const SITE_NAME = 'Gereja DSCM Batu'
export const BRAND_SHORT = 'DSCM Batu'
/** SITE_URL mengikuti origin yang sedang diakses (localhost di development). */
export const SITE_URL = typeof window !== 'undefined' ? window.location.origin : ''

/**
 * URL WEB PUBLIK — dipakai dari SPA admin (admin.domain.com) untuk link
 * "Lihat Website" / "Kembali ke Beranda".
 *
 * - Development: default origin saat ini (satu origin localhost:5173).
 * - Production admin: set VITE_PUBLIC_SITE_URL=https://domain.com di build
 *   admin, karena origin admin adalah admin.domain.com (bukan web publik).
 */
export const PUBLIC_SITE_URL =
  (import.meta.env.VITE_PUBLIC_SITE_URL as string | undefined) ||
  (typeof window !== 'undefined' ? window.location.origin : '')

// Dev helper: ingatkan saat build production tanpa VITE_PUBLIC_SITE_URL,
// karena fallback ke window.location.origin akan mengarahkan link "Lihat
// Website" kembali ke domain admin, bukan web publik.
if (
  import.meta.env.PROD
  && !import.meta.env.VITE_PUBLIC_SITE_URL
) {
  console.warn(
    '[brand] VITE_PUBLIC_SITE_URL belum di-set untuk build admin production. ' +
    'Link "Lihat Website" / "Kembali ke Beranda" akan mengarah ke origin saat ini.',
  )
}
export const DEFAULT_DESC =
  'Website Resmi Gereja DSCM Batu. Tempat bersekutu, beribadah, dan bertumbuh bersama dalam iman, kasih, dan pelayanan kristiani di Kota Batu.'