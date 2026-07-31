/**
 * ─── Domain Configuration ─────────────────────────────────────────────────
 *
 * Mendeteksi apakah aplikasi berjalan di subdomain admin (admin.domain.com)
 * atau di domain publik (domain.com), dan menyediakan URL yang diperlukan.
 *
 * Di development (localhost), semua rute ditampilkan — subdomain check
 * hanya berlaku di production.
 *
 * Environment variables:
 *   VITE_ADMIN_URL   — URL lengkap admin subdomain (e.g. https://admin.dscmbatu.org)
 *   VITE_PUBLIC_URL  — URL domain publik (e.g. https://dscmbatu.org)
 *
 * ⚠️ VITE_ADMIN_URL dan VITE_PUBLIC_URL hanya dipakai di komponen UI
 *    (link eksternal, redirect). API call tetap pakai baseURL relatif /api.
 * ───────────────────────────────────────────────────────────────────────────
 */

const ADMIN_URL = import.meta.env.VITE_ADMIN_URL || 'http://localhost:5173'
const PUBLIC_URL = import.meta.env.VITE_PUBLIC_URL || 'http://localhost:5173'

/**
 * Apakah request berasal dari subdomain admin?
 *
 * Aturan:
 * - Development (localhost / 127.0.0.1) → false (tampilkan semua rute)
 * - Production  → true jika hostname dimulai dengan 'admin.'
 */
export function isAdminDomain(): boolean {
  if (import.meta.env.DEV) return false

  const hostname = window.location.hostname
  return hostname.startsWith('admin.')
}

/**
 * URL lengkap admin subdomain.
 * Contoh: https://admin.dscmbatu.org
 */
export function getAdminUrl(path = ''): string {
  const base = ADMIN_URL.replace(/\/+$/, '')
  return path ? `${base}${path.startsWith('/') ? path : `/${path}`}` : base
}

/**
 * URL lengkap domain publik.
 * Contoh: https://dscmbatu.org
 */
export function getPublicUrl(path = ''): string {
  const base = PUBLIC_URL.replace(/\/+$/, '')
  return path ? `${base}${path.startsWith('/') ? path : `/${path}`}` : base
}
