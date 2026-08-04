import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import api from '@/lib/api'
import type { InformasiGereja } from '@/types'

/**
 * ─── Informasi Gereja — SATU FETCH, DIBAGI ──────────────────────────────────
 *
 * Provider dipasang di PublicLayout — semua halaman publik dan footer
 * mengambil data dari sumber yang sama.
 *
 * Reliability (hasil audit):
 * - Tidak ada error yang ditelan diam-diam: kegagalan fetch tercatat via
 *   console.error (dev) dan disimpan ke state `error` untuk ditampilkan UI.
 * - State eksplisit: `loading` / `error` / `data` (loaded) — UI tidak perlu
 *   menebak-nebak apakah masih loading, gagal, atau memang kosong.
 * - Auto-retry SATU KALI jika fetch pertama gagal (tanpa polling).
 * - Refetch otomatis (diam-diam) saat user kembali ke tab (visibilitychange),
 *   sehingga data yang baru disimpan dari tab admin langsung tampil tanpa
 *   hard reload.
 */
/** Event yang dipancarkan AdminInformasiGerejaPage setelah save berhasil. */
export const INFOGEREJA_UPDATED_EVENT = 'informasi-gereja:updated'

interface InformasiGerejaContextValue {
  data: InformasiGereja | null
  loading: boolean
  error: string | null
  refreshInformasiGereja: () => Promise<void>
}

const InformasiGerejaContext = createContext<InformasiGerejaContextValue | null>(null)

/** Fallback defensif — dipakai jika hook dipanggil di luar provider. */
const EMPTY_STATE: InformasiGerejaContextValue = {
  data: null,
  loading: false,
  error: null,
  refreshInformasiGereja: async () => {},
}

export function InformasiGerejaProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<InformasiGereja | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  /** Hanya satu auto-retry per periode gagal (aman terhadap StrictMode dev). */
  const autoRetried = useRef(false)
  /** Handle timer auto-retry — dibersihkan saat unmount agar tidak ada leak. */
  const retryTimer = useRef<number | undefined>(undefined)
  /** Snapshot terbaru utk handler event agar tidak ada stale closure. */
  const stateRef = useRef({ data, loading })
  stateRef.current = { data, loading }

  const fetchInfo = useCallback(async (background = false) => {
    // background (refetch diam-diam): pertahankan data lama agar tidak flicker
    if (!background) setLoading(true)
    setError(null)

    try {
      const res = await api.get<InformasiGereja>('/informasi-gereja')
      setData(res.data)
      autoRetried.current = false
    } catch (err) {
      // #1 — jangan menelan error diam-diam
      if (import.meta.env.DEV) {
        console.error('[InformasiGereja] Gagal mengambil data informasi gereja:', err)
      }
      setError('Gagal mengambil data informasi gereja.')

      // #3 — retry otomatis satu kali pada kegagalan pertama
      if (!autoRetried.current) {
        autoRetried.current = true
        retryTimer.current = window.setTimeout(() => { void fetchInfo(true) }, 1500)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  // #4 — expose method refresh utk dipanggil dari mana saja (mis. tombol "Coba Lagi")
  const refreshInformasiGereja = useCallback(() => fetchInfo(false), [fetchInfo])

  // Fetch awal saat mount
  useEffect(() => {
    void fetchInfo(false)
  }, [fetchInfo])

  // Bersihkan timer auto-retry saat provider unmount
  useEffect(() => () => window.clearTimeout(retryTimer.current), [])

  // #5 — saat user kembali ke tab: segarkan diam-diam agar data selalu terbaru
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'visible' && !stateRef.current.loading) {
        void fetchInfo(true)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [fetchInfo])

  // #5b — Admin menyimpan Informasi Gereja → event 'informasi-gereja:updated'
  // dipancarkan AdminInformasiGerejaPage; provider refetch diam-diam agar
  // halaman publik langsung menampilkan data terbaru tanpa hard reload.
  useEffect(() => {
    const onUpdated = () => {
      if (!stateRef.current.loading) {
        void fetchInfo(true)
      }
    }
    window.addEventListener(INFOGEREJA_UPDATED_EVENT, onUpdated)
    return () => window.removeEventListener(INFOGEREJA_UPDATED_EVENT, onUpdated)
  }, [fetchInfo])

  const value: InformasiGerejaContextValue = { data, loading, error, refreshInformasiGereja }

  return (
    <InformasiGerejaContext.Provider value={value}>
      {children}
    </InformasiGerejaContext.Provider>
  )
}

// hook + provider di file yang sama menonaktifkan Fast Refresh utk file ini (dev-only) — konvensi sama dgn Toast.tsx.
// oxlint-disable-next-line react/only-export-components
export function useInformasiGereja(): InformasiGerejaContextValue {
  const ctx = useContext(InformasiGerejaContext)
  // Provider selalu ada di PublicLayout; fallback utk pemakaian di luar provider.
  return ctx ?? EMPTY_STATE
}
