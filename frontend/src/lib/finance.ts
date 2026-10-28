import axios from 'axios'
import { API_ORIGIN } from '@/lib/env'

/**
 * financeApi — axios instance khusus endpoint Laporan Keuangan.
 *
 * Terpisah dari `api` (lib/api.ts) karena:
 *   - Login halaman laporan menggunakan TOKEN pendek (bukan session admin).
 *   - Token dikirim via `Authorization: Bearer <token>` (bukan cookie session).
 *   - 401 dari endpoint ini TIDAK boleh memicu event `auth:unauthorized`
 *     (yang akan me-reset session admin global).
 */
const financeApi = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  // withCredentials wajib agar cookie CSRF (XSRF-TOKEN) ikut terbaca & terkirim
  // (sama seperti instance `api`) — endpoint finance tetap berbasis Bearer token,
  // session admin yang kebetulan ada TIDAK digunakan untuk autentikasi laporan.
  withCredentials: true,
  // WAJIB untuk deployment cross-origin (dscmbatu.org → api.dscmbatu.org):
  // axios hanya mengirim header X-XSRF-TOKEN otomatis untuk request same-origin
  // atau saat opsi ini true. Tanpa ini, POST /api/finance/login ditolak Laravel
  // dengan "CSRF token mismatch". (Lihat resolveConfig.js axios.)
  withXSRFToken: true,
  headers: {
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
})

/** Token finance aktif — disimpan di memory (bukan cookie/localStorage). */
let financeToken: string | null = null

financeApi.interceptors.request.use((config) => {
  if (financeToken) {
    config.headers.Authorization = `Bearer ${financeToken}`
  }
  return config
})

// Token expired / invalid → beri tahu FinanceGuard untuk kembali ke form login
// (TANPA menyentuh session admin global).
financeApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.dispatchEvent(new CustomEvent('finance:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export function setFinanceToken(token: string | null) {
  financeToken = token
}

export function getFinanceToken() {
  return financeToken
}

/** Nama jemaat yang login (untuk sapaan) — di memory, ikut hilang bersama token. */
let financeNama: string | null = null

export function setFinanceNama(nama: string | null) {
  financeNama = nama
}

export function getFinanceNama() {
  return financeNama
}

export default financeApi
