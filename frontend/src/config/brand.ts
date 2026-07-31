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
export const SITE_URL = 'https://dscmbatu.org'
export const DEFAULT_DESC =
  'Website Resmi Gereja DSCM Batu. Tempat bersekutu, beribadah, dan bertumbuh bersama dalam iman, kasih, dan pelayanan kristiani di Kota Batu.'
