import axios from 'axios'

// VITE_API_URL — in production, set this to the backend's full URL (e.g. https://api.domain.com)
// In development with Vite proxy, leaving it empty falls back to '/api' (proxied by Vite)
const API_BASE = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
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
        // If user was logged in, clear the stale user data via CustomEvent
        if (!window.location.pathname.startsWith('/login')) {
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

    // 500 Internal Server Error — add upload-specific hint
    if (status === 500) {
      const url = (err as any)?.config?.url || ''
      if (url.includes('galeri')) {
        return 'Gagal menyimpan gambar. File terlalu besar atau format tidak didukung server. Coba gunakan gambar berukuran lebih kecil.'
      }
      return data?.message || 'Terjadi kesalahan server. Silakan coba lagi nanti.'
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
 * The Sanctum CSRF endpoint lives at /sanctum/csrf-cookie (NOT under /api/),
 * so we construct the URL manually using VITE_API_URL (stripping '/api' suffix).
 *
 * Development (no VITE_API_URL):  GET /sanctum/csrf-cookie  (proxied by Vite)
 * Production (VITE_API_URL set):  GET https://backend/sanctum/csrf-cookie
 */
export const getCsrfCookie = () => {
  const csrfBase = import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
    : ''
  return axios.get(`${csrfBase}/sanctum/csrf-cookie`, { withCredentials: true })
}

export default api
