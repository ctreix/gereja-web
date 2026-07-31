import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import api from '@/lib/api'
import type { InformasiGereja } from '@/types'

/**
 * ─── Informasi Gereja — SATU FETCH, DIBAGI ──────────────────────────────────
 *
 * Menghilangkan duplikasi fetch `/informasi-gereja` di WelcomePage & PublicFooter.
 * Provider dipasang di PublicLayout — semua halaman publik dan footer
 * mengambil data dari sumber yang sama.
 */
const InformasiGerejaContext = createContext<InformasiGereja | null>(null)

export function InformasiGerejaProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<InformasiGereja | null>(null)

  useEffect(() => {
    api
      .get<InformasiGereja>('/informasi-gereja')
      .then(res => setSettings(res.data))
      .catch(() => {})
  }, [])

  return (
    <InformasiGerejaContext.Provider value={settings}>
      {children}
    </InformasiGerejaContext.Provider>
  )
}

export function useInformasiGereja(): InformasiGereja | null {
  return useContext(InformasiGerejaContext)
}
