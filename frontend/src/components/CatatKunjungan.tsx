import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { API_ORIGIN } from '@/lib/env'

/**
 * Mencatat kunjungan halaman ke backend setiap pindah halaman (web publik saja).
 *
 * - Dikirim sebagai text/plain + tanpa cookie → "simple request" CORS, tanpa
 *   preflight & tanpa session. Backend sendiri yang membuat hash pengunjung.
 * - keepalive: tetap terkirim meski pengunjung langsung menutup tab.
 * - Gagal dicatat? Diabaikan — tidak boleh mengganggu pengunjung.
 */
export default function CatatKunjungan() {
  const { pathname } = useLocation()
  const terakhir = useRef<string | null>(null)

  useEffect(() => {
    // Cegah catat ganda untuk path yang sama (StrictMode / re-render)
    if (terakhir.current === pathname) return
    terakhir.current = pathname

    fetch(`${API_ORIGIN}/api/kunjungan`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ path: pathname }),
      credentials: 'omit',
      keepalive: true,
    }).catch(() => {})
  }, [pathname])

  return null
}
