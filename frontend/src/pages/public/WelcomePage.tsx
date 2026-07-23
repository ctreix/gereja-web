import { useEffect, useState, useRef, useCallback } from 'react'
import PublicLayout from '@/components/PublicLayout'
import api from '@/lib/api'
import type { JadwalIbadah, GaleriAlbum } from '@/types'

// Section Components
import HeroSection from '@/components/welcome/HeroSection'
import TentangSection from '@/components/welcome/TentangSection'
import JadwalSection from '@/components/welcome/JadwalSection'
import BeritaSection from '@/components/welcome/BeritaSection'
import ArtikelSection from '@/components/welcome/ArtikelSection'
import GaleriSection from '@/components/welcome/GaleriSection'
import RenunganSection from '@/components/welcome/RenunganSection'
import KomisiSection from '@/components/welcome/KomisiSection'
import KontakSection from '@/components/welcome/KontakSection'

export default function WelcomePage() {
  const [jadwal, setJadwal] = useState<JadwalIbadah[]>([])
  const [berita, setBerita] = useState<any[]>([])
  const [artikel, setArtikel] = useState<any[]>([])
  const [galeri, setGaleri] = useState<GaleriAlbum[]>([])
  const [komisi, setKomisi] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const jadwalRef = useRef<HTMLElement>(null)
  const lokasiRef = useRef<HTMLElement>(null)

  useEffect(() => {
    document.title = 'Gereja DSCM Batu - Keluarga Allah di Kota Batu'
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'Website Resmi Gereja DSCM Batu. Tempat bersekutu, beribadah, dan bertumbuh bersama dalam iman, kasih, dan pelayanan kristiani di Kota Batu.')
  }, [])

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.get<JadwalIbadah[]>('/jadwal'),
      api.get<any[]>('/berita'),
      api.get<any[]>('/artikel'),
      api.get<GaleriAlbum[]>('/galeri'),
      api.get<any[]>('/komisi'),
    ]).then(([jadwalRes, beritaRes, artikelRes, galeriRes, komisiRes]) => {
      setJadwal(jadwalRes.data)
      setBerita(beritaRes.data.filter((b: any) => b.status === 'publish'))
      setArtikel(artikelRes.data.filter((a: any) => a.status === 'publish'))
      setGaleri(galeriRes.data.filter((a: GaleriAlbum) => a.status === 'publish'))
      setKomisi(komisiRes.data)
    }).catch(() => {
      setError('Gagal memuat data. Silakan refresh halaman.')
    }).finally(() => setLoading(false))
  }, [])

  const scrollTo = useCallback((ref: React.RefObject<HTMLElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  return (
    <PublicLayout>
      <HeroSection
        onScrollToJadwal={() => scrollTo(jadwalRef)}
        onScrollToLokasi={() => scrollTo(lokasiRef)}
      />

      <TentangSection />

      <JadwalSection
        ref={jadwalRef}
        loading={loading}
        error={error}
        jadwal={jadwal}
      />

      <BeritaSection
        loading={loading}
        berita={berita}
      />

      <ArtikelSection
        loading={loading}
        artikel={artikel}
      />

      <GaleriSection
        loading={loading}
        galeri={galeri}
      />

      <RenunganSection
        loading={loading}
        artikel={artikel}
      />

      <KomisiSection
        loading={loading}
        komisi={komisi}
      />

      <KontakSection ref={lokasiRef} />
    </PublicLayout>
  )
}
