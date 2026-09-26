import axios from 'axios'
import { API_ORIGIN } from '@/lib/env'

// Perluas tipe axios agar request bisa menandai dirinya sebagai request yang
// 401-nya TIDAK boleh memicu event global `auth:unauthorized`.
// (dipakai misalnya oleh hydration GET /user untuk guest — 401 di sana wajar.)
declare module 'axios' {
  export interface AxiosRequestConfig {
    /** 401 pada request ini tidak memicu event global auth:unauthorized. */
    skipAuthEvent?: boolean
  }
}

const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  withCredentials: true,
  // WAJIB untuk deployment cross-origin (admin.dscmbatu.org → api.dscmbatu.org):
  // axios hanya mengirim header X-XSRF-TOKEN otomatis untuk request same-origin
  // atau saat opsi ini true. Tanpa ini, POST /login & request lain ditolak
  // Laravel dengan "CSRF token mismatch". (Lihat resolveConfig.js axios.)
  withXSRFToken: true,
  headers: {
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
})

// ─── Response Interceptor — Global Error Handling ─────────────────────────

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      // Network error (no response from server)
      console.warn('[API] Network Error — server may be unreachable')
      return Promise.reject(error)
    }

    const { status } = error.response

    switch (status) {
      case 401:
        // Unauthorized — session expired or not logged in
        console.warn('[API] 401 Unauthorized')
        // Notify AuthContext to clear stale user data.
        // Request dengan flag `skipAuthEvent` (mis. hydration GET /user utk guest)
        // TIDAK memicu event global — 401 tsb adalah hal wajar (belum login),
        // bukan session yang tiba-tiba habis.
        if (!error.config?.skipAuthEvent) {
          window.dispatchEvent(new CustomEvent('auth:unauthorized'))
        }
        break

      case 403:
        // Forbidden — user doesn't have required role
        console.warn('[API] 403 Forbidden')
        break

      case 404:
        // Not Found
        console.warn('[API] 404 Not Found:', error.config?.url)
        break

      case 422:
        // Validation Error — let the page handle it
        break

      case 429:
        // Too Many Requests
        console.warn('[API] 429 Rate Limited')
        break

      case 500:
        // Internal Server Error
        console.error('[API] 500 Internal Server Error:', error.config?.url)
        break

      default:
        console.warn(`[API] ${status}`, error.config?.url)
    }

    return Promise.reject(error)
  }
)

/**
 * Extracts a user-friendly error message from an API error response.
 * Handles upload-specific errors like 413 Payload Too Large and 500 Internal Server Error.
 */
export function getApiError(err: unknown, fallback = 'Terjadi kesalahan. Silakan coba lagi.'): string {
  if (typeof err === 'string') return err

  // Standard Axios error with response
  const e = err as { response?: { status: number; data?: { message?: string; errors?: Record<string, string[]> } }; message?: string }

  if (e?.response) {
    const { status, data } = e.response

    // 413 Payload Too Large — file upload exceeds server limit
    if (status === 413) {
      return 'File terlalu besar. Server tidak menerima upload lebih dari 8 MB. Perkecil ukuran gambar atau gunakan format yang lebih ringkas.'
    }

    // 500 Internal Server Error — jangan menebak penyebab (mis. "file terlalu
    // besar"): ukuran/format sudah divalidasi (413/422). 500 = bug server;
    // detail ada di storage/logs/laravel.log. "Server Error" = pesan generik
    // Laravel saat APP_DEBUG=false.
    if (status === 500) {
      const msg = data?.message
      return msg && msg !== 'Server Error'
        ? msg
        : 'Terjadi kesalahan server. Silakan coba lagi nanti atau hubungi pengelola website.'
    }

    if (data?.message) return data.message

    // Check for validation errors — return the first one
    if (data?.errors) {
      const firstKey = Object.keys(data.errors)[0]
      if (firstKey) {
        const msgs = data.errors[firstKey]
        if (msgs?.length) return msgs[0]
      }
    }

    // Generic status-based messages
    const statusMessages: Record<number, string> = {
      404: 'Data tidak ditemukan di server.',
      422: 'Data yang dikirim tidak valid. Periksa kembali input Anda.',
      429: 'Terlalu banyak permintaan. Silakan tunggu beberapa saat.',
    }
    if (statusMessages[status]) return statusMessages[status]
  }

  // Network errors (no response from server)
  if (e?.message?.includes('Network Error')) {
    return 'Koneksi ke server terputus. Periksa koneksi internet Anda dan pastikan server sedang berjalan.'
  }

  // Timeout error
  if (e?.message?.includes('timeout') || e?.message?.includes('Timeout')) {
    return 'Server tidak merespon. Mungkin file terlalu besar atau koneksi lambat. Coba dengan file yang lebih kecil.'
  }

  return fallback
}

/**
 * Get a fresh CSRF cookie from Sanctum before state-changing requests.
 *
 * Endpoint /sanctum/csrf-cookie — diproxy Vite ke backend di development,
 * mengikuti API_ORIGIN di production (VITE_API_BASE_URL).
 */
export const getCsrfCookie = () => {
  return axios.get(`${API_ORIGIN}/sanctum/csrf-cookie`, { withCredentials: true })
}

export default api
