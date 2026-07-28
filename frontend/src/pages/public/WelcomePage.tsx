import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import PublicLayout from '@/components/PublicLayout'
import api from '@/lib/api'

import BackToTop from '@/components/welcome/BackToTop'
import Hero from '@/components/welcome/Hero'
import About from '@/components/welcome/About'
import Schedule from '@/components/welcome/Schedule'
import Ministry from '@/components/welcome/Ministry'
import News from '@/components/welcome/News'
import RenunganSection from '@/components/welcome/Renungan'
import Gallery from '@/components/welcome/Gallery'
import FinancePreview from '@/components/welcome/FinancePreview'
import Kontak from '@/components/welcome/Kontak'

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
  const location = useLocation()
  const navigate = useNavigate()
  const scrollTo = (location.state as { scrollTo?: string } | null)?.scrollTo
  const hashFromUrl = window.location.hash.replace('#', '')

  const [settings, setSettings] = useState<WebsiteSettings | null>(null)

  useEffect(() => {
    document.title = 'Gereja DSCM Batu - Komunitas Iman yang Berdampak'
    document.querySelector('meta[name="description"]')?.setAttribute(
      'content',
      'Gereja DSCM Batu - Komunitas yang berakar pada kasih dan kebenaran. Ibadah Raya setiap Minggu pukul 08.00 & 17.00 WIB.'
    )
  }, [])

  // Scroll ke section setelah mount — langsung, tanpa nunggu loading
  useEffect(() => {
    const scrollToSection = (targetId: string) => {
      const el = document.getElementById(targetId)
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 80
        window.scrollTo({ top, behavior: 'smooth' })
      }
    }

    // Prioritas: location.state.scrollTo
    if (scrollTo) {
      // Gunakan rAF untuk nunggu render selesai, tanpa nunggu API
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          scrollToSection(scrollTo)
          navigate('/', { replace: true, state: {} })
        })
      })
      return
    }

    // URL hash
    if (hashFromUrl) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          scrollToSection(hashFromUrl)
        })
      })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // Fetch settings — digunakan Hero, About, Kontak
    api.get<WebsiteSettings>('/pengaturan-website')
      .then(res => setSettings(res.data))
      .catch(() => {}) // fallback values already exist
  }, [])

  return (
    <PublicLayout>
      <BackToTop />

      <Hero settings={settings} />
      <About settings={settings} />
      <Schedule />
      <Ministry />
      <News />
      <RenunganSection />
      <Gallery />
      <FinancePreview />
      <Kontak settings={settings} />
    </PublicLayout>
  )
}
