import { useEffect, useState } from 'react'
import PublicLayout from '@/components/PublicLayout'
import api from '@/lib/api'
import { useToast } from '@/components/Toast'
import type { JadwalIbadah, GaleriAlbum, Komisi } from '@/types'

// Premium components from repo design
import Navbar from '@/components/welcome/Navbar'
import BackToTop from '@/components/welcome/BackToTop'
import Hero from '@/components/welcome/Hero'
import About from '@/components/welcome/About'
import Scripture from '@/components/welcome/Scripture'
import Schedule from '@/components/welcome/Schedule'
import Ministry from '@/components/welcome/Ministry'
import News from '@/components/welcome/News'
import Renungan from '@/components/welcome/Renungan'
import Gallery from '@/components/welcome/Gallery'
import Kontak from '@/components/welcome/Kontak'
import JoinUs from '@/components/welcome/JoinUs'
import Footer from '@/components/welcome/Footer'

interface WebsiteSettings {
  nama_gereja: string
  logo: string | null
  hero_image: string | null
  tentang_gereja: string
  alamat: string
  google_maps: string
  nomor_telepon: string
  email: string
  instagram: string
  facebook: string
  youtube: string
  whatsapp: string
  jam_ibadah_sesi1: string
  jam_ibadah_sesi2: string
  lokasi_ibadah: string
  tahun_berdiri: string
  jumlah_jemaat: string
  jumlah_komisi: string
  deskripsi_singkat: string
}

export default function WelcomePage() {
  const toast = useToast()
  const [jadwal, setJadwal] = useState<JadwalIbadah[]>([])
  const [berita, setBerita] = useState<any[]>([])
  const [renungan, setRenungan] = useState<any[]>([])
  const [galeri, setGaleri] = useState<GaleriAlbum[]>([])
  const [komisi, setKomisi] = useState<Komisi[]>([])
  const [settings, setSettings] = useState<WebsiteSettings | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    document.title = 'Gereja DSCM Batu - Komunitas Iman yang Berdampak'
    document.querySelector('meta[name="description"]')?.setAttribute(
      'content',
      'Gereja DSCM Batu - Komunitas yang berakar pada kasih dan kebenaran. Ibadah Raya setiap Minggu pukul 08.00 & 17.00 WIB.'
    )
  }, [])

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.get<JadwalIbadah[]>('/jadwal').catch(() => ({ data: [] as JadwalIbadah[] })),
      api.get<any[]>('/berita').catch(() => ({ data: [] as any[] })),
      api.get<GaleriAlbum[]>('/galeri').catch(() => ({ data: [] as GaleriAlbum[] })),
      api.get<Komisi[]>('/komisi').catch(() => ({ data: [] as Komisi[] })),
      api.get<WebsiteSettings>('/pengaturan-website').catch(() => ({ data: null })),
    ]).then(([jadwalRes, beritaRes, galeriRes, komisiRes, settingsRes]) => {
      setJadwal(jadwalRes.data)
      setBerita(beritaRes.data.filter((b: any) => b.status === 'publish'))
      // Renungan: berita dengan kategori 'Rohani'
      const allBerita = beritaRes.data
      setRenungan(
        allBerita
          .filter((b: any) => b.status === 'publish' && b.kategori?.toLowerCase() === 'rohani')
          .slice(0, 10)
      )
      setGaleri(galeriRes.data.filter((a: GaleriAlbum) => a.status === 'publish'))
      setKomisi(komisiRes.data)
      setSettings(settingsRes.data)
    }).catch(() => {
      console.warn('Gagal memuat data, menggunakan data statis.')
      toast.warning('Gagal memuat data dari server. Menampilkan data contoh.')
    }).finally(() => setLoading(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <PublicLayout hideNav hideFooter>
      {/* Premium fixed navbar */}
      <Navbar settings={settings} />

      {/* Back to top floating button */}
      <BackToTop />

      {/* Landing page sections */}
      <Hero settings={settings} />
      <About settings={settings} />
      <Scripture />
      <Schedule items={jadwal} loading={loading} />
      <Ministry items={komisi} loading={loading} />
      <News items={berita} loading={loading} />
      <Renungan items={renungan} loading={loading} />
      <Gallery albums={galeri} loading={loading} />
      <Kontak settings={settings} />
      <JoinUs settings={settings} />

      {/* Premium footer */}
      <Footer settings={settings} />
    </PublicLayout>
  )
}
