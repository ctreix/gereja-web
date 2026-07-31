import { useState, useEffect } from 'react'
import PublicLayout from '@/components/PublicLayout'
import SEO, { OrganizationSchema } from '@/components/SEO'
import api from '@/lib/api'

import BackToTop from '@/components/welcome/BackToTop'
import Hero from '@/components/welcome/Hero'
import About from '@/components/welcome/About'
import Schedule from '@/components/welcome/Schedule'
import Ministry from '@/components/welcome/Ministry'
import BidangSection from '@/components/welcome/BidangSection'
import News from '@/components/welcome/News'
import Gallery from '@/components/welcome/Gallery'
import FinancePreview from '@/components/welcome/FinancePreview'
import CallToAction from '@/components/welcome/CallToAction'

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
  const [settings, setSettings] = useState<WebsiteSettings | null>(null)

  useEffect(() => {
    api.get<WebsiteSettings>('/pengaturan-website')
      .then(res => setSettings(res.data))
      .catch(() => {})
  }, [])

  return (
    <PublicLayout>
      <SEO
        title="Gereja DSCM Batu"
        description="Komunitas yang berakar pada kasih dan kebenaran. Ibadah Raya setiap Minggu pukul 08.00 & 17.00 WIB. Rumah rohani bagi setiap pribadi dan keluarga di Kota Batu."
        path="/"
      />
      <OrganizationSchema />
      <BackToTop />

      <Hero settings={settings} />
      <About settings={settings} />
      <Schedule />
      <Ministry />
      <BidangSection />
      <News />
      <Gallery />
      <FinancePreview />
      <CallToAction />
    </PublicLayout>
  )
}
