import axios from 'axios'

const api = axios.create({
  baseURL: '/api', // Proxied to http://localhost:8000/api via vite.config.ts
  withCredentials: true, // Required for Sanctum cookie-based auth
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest', // Needed for Laravel to detect AJAX requests
  },
})

/**
 * Get a fresh CSRF cookie from Sanctum before state-changing requests.
 * Call this before the first login/register attempt.
 */
export const getCsrfCookie = () =>
  axios.get('/sanctum/csrf-cookie', { withCredentials: true })

export default api
