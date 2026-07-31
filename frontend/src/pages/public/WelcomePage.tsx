import PublicLayout from '@/components/PublicLayout'
import SEO, { OrganizationSchema } from '@/components/SEO'
import { useInformasiGereja } from '@/contexts/InformasiGerejaContext'
import { SITE_NAME } from '@/config/brand'

import BackToTop from '@/components/welcome/BackToTop'
import Hero from '@/components/welcome/Hero'
import About from '@/components/welcome/About'
import Schedule from '@/components/welcome/Schedule'
import Ministry from '@/components/welcome/Ministry'
import BidangSection from '@/components/welcome/BidangSection'
import News from '@/components/welcome/News'
import Gallery from '@/components/welcome/Gallery'
import FinancePreview from '@/components/welcome/FinancePreview'
import LocationContact from '@/components/welcome/LocationContact'

export default function WelcomePage() {
  const settings = useInformasiGereja()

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
      <About />
      <Schedule />
      <Ministry />
      <BidangSection />
      <News />
      <Gallery />
      <FinancePreview />
      <LocationContact settings={settings} />
    </PublicLayout>
  )
}
