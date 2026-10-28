import PublicLayout from '@/components/PublicLayout'
import SEO, { OrganizationSchema } from '@/components/SEO'
import { SITE_NAME } from '@/config/brand'

import BackToTop from '@/components/welcome/BackToTop'
import Hero from '@/components/welcome/Hero'
import About from '@/components/welcome/About'
import Schedule from '@/components/welcome/Schedule'
import EventSection from '@/components/welcome/EventSection'
import Ministry from '@/components/welcome/Ministry'
import BidangSection from '@/components/welcome/BidangSection'
import News from '@/components/welcome/News'
import Gallery from '@/components/welcome/Gallery'
import FinancePreview from '@/components/welcome/FinancePreview'
import LocationContact from '@/components/welcome/LocationContact'

export default function WelcomePage() {
  return (
    <PublicLayout>
      <SEO
        title={SITE_NAME}
        description="Komunitas yang berakar pada kasih dan kebenaran, bertumbuh dalam Kristus. Temukan jadwal ibadah, berita, galeri, dan informasi gereja di Kota Batu."
        path="/"
      />
      <OrganizationSchema />
      <BackToTop />

      <Hero />
      {/* Revisi klien (2026-10-16): Berita dipindah ke atas Tentang Kami */}
      <News />
      <About />
      <Schedule />
      {/* Revisi klien (2026-10-28): Event Gereja di antara Jadwal & Komisi */}
      <EventSection />
      <Ministry />
      <BidangSection />
      <Gallery />
      <FinancePreview />
      <LocationContact />
    </PublicLayout>
  )
}
