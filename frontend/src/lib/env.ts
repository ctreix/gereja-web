/**
 * ─── Build-time Environment (Vite) ───────────────────────────────────────────
 * Variabel dibaca SAAT BUILD (bukan runtime) — di-inline oleh Vite.
 * Sumber tunggal untuk konfigurasi origin API agar tidak diduplikasi
 * di api.ts / finance.ts / utils.ts.
 */

/**
 * Origin API backend (VITE_API_BASE_URL), trailing slash dibuang.
 *
 * - Development: kosong → same-origin (path relatif diproxy Vite ke backend).
 * - Production cross-origin (Hostinger): set
 *   `VITE_API_BASE_URL=https://api.example.com` saat build frontend.
 */
export const API_ORIGIN = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '').replace(/\/+$/, '')
