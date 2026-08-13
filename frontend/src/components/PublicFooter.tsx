import { type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import SocialIcon from '@/components/SocialIcon'
import { useLandingNavigation } from '@/hooks/useLandingNavigation'
import { scrollToSectionEl } from '@/lib/utils'
import { SITE_NAME } from '@/config/brand'
import ChurchLogo from '@/components/ChurchLogo'
import { useInformasiGereja } from '@/contexts/InformasiGerejaContext'
import { normalizeSocialUrl } from '@/lib/utils'

function FooterNavLink({ label, sectionId, onLanding }: { label: string; sectionId: string; onLanding: boolean }) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (onLanding) {
      e.preventDefault()
      scrollToSectionEl(sectionId)
    }
    // Jika tidak di landing: <Link to="/" state={{ scrollTo: sectionId }}>
    // akan navigate ke landing, ScrollToTop handle scroll
  }

  return (
    <Link
      to="/"
      state={{ scrollTo: sectionId }}
      onClick={handleClick}
      className="font-sans text-sm text-white/36 hover:text-gold-400 flex items-center gap-2.5 transition-colors duration-200 group"
    >
      <ChevronRight size={11} className="text-gold-700/40 group-hover:text-gold-500 transition-colors shrink-0" />
      {label}
    </Link>
  )
}

export default function PublicFooter() {
  const { footerLinks, isLanding } = useLandingNavigation()
  const { data: settings } = useInformasiGereja()

  // WhatsApp tidak ditampilkan di row sosial (kanal kontak utama ada di
  // tombol "Chat WhatsApp" di section Kontak) — konsisten dengan landing.
  const socials = ([
    { platform: 'instagram', href: normalizeSocialUrl(settings?.instagram), label: 'Instagram' },
    { platform: 'facebook', href: normalizeSocialUrl(settings?.facebook), label: 'Facebook' },
    { platform: 'youtube', href: normalizeSocialUrl(settings?.youtube), label: 'YouTube' },
  ] as const)
    .filter(s => s.href)

  // CTA kontak → scroll ke section #kontak (sama seperti FooterNavLink)
  const handleKontakClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (isLanding) {
      e.preventDefault()
      scrollToSectionEl('kontak')
    }
  }

  return (
    <footer id="page-footer" className="bg-ink-950 border-t border-white/5 pt-24 pb-10">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-14 mb-20">

          {/* Brand */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-4 mb-7">
              {/* Logo tanpa kotak — gambar logo tampil langsung (transparan) */}
              <ChurchLogo className="w-12 h-12" />
              <div>
                <div className="font-display font-semibold text-[1.25rem] text-white leading-none">
                  {SITE_NAME}
                </div>
              </div>
            </div>
            <p className="font-sans text-white/36 text-sm leading-[1.8] max-w-[280px] mb-9">
              Rumah rohani bagi setiap pribadi dan keluarga untuk berakar, bertumbuh, dan berdampak bagi Kota Batu.
            </p>
            {socials.length > 0 && (
              <div>
                <p className="font-sans text-white/28 text-[0.7rem] uppercase tracking-[0.08em] mb-3.5">Ikuti Kami di Media Sosial</p>
                <div className="flex gap-3">
                  {socials.map(({ platform, href, label }) => (
                    <a key={label} href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="w-10 h-10 rounded-xl bg-white/5 border border-white/7 flex items-center justify-center text-white/32 hover:text-white hover:border-gold-500/35 hover:bg-white/8 transition-all duration-300">
                      <SocialIcon platform={platform} size={16} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <h4 className="font-display font-semibold text-[1.05rem] text-white mb-7 flex items-center gap-3">
              <span className="h-px w-5 bg-gold-600" /> Navigasi
            </h4>
            <ul className="space-y-3.5">
              {footerLinks.map(l => (
                <li key={l.name}>
                  <FooterNavLink label={l.name} sectionId={l.sectionId} onLanding={isLanding} />
                </li>
              ))}
            </ul>
          </div>

          {/* Contact CTA — footer singkat: arahkan ke section Kontak, tidak mengulang isinya */}
          <div className="md:col-span-4">
            <h4 className="font-display font-semibold text-[1.05rem] text-white mb-7 flex items-center gap-3">
              <span className="h-px w-5 bg-gold-600" /> Hubungi Kami
            </h4>
            <p className="font-sans text-white/36 text-sm leading-[1.7] max-w-[280px] mb-8">
              Butuh informasi tentang ibadah, pelayanan, atau kegiatan gereja? Kunjungi bagian Kontak untuk menghubungi kami.
            </p>
            <Link
              to="/"
              state={{ scrollTo: 'kontak' }}
              onClick={handleKontakClick}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gold-600 text-ink-950 text-xs font-bold uppercase tracking-[0.1em] hover:bg-gold-500 hover:-translate-y-0.5 transition-all duration-200"
            >
              Kunjungi Bagian Kontak <ChevronRight size={13} />
            </Link>
          </div>
        </div>

        {/* Ornamental divider */}
        <div className="sacred-divider mb-9">✦ {SITE_NAME} ✦</div>

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-3">
          <span className="font-sans text-white/20 text-xs">
            &copy; {new Date().getFullYear()} {SITE_NAME}. Semua hak dilindungi.
          </span>
          <span className="font-display italic text-gold-700/45 text-[0.95rem]">
            &ldquo;Bertumbuh bersama dalam kasih Kristus.&rdquo;
          </span>
        </div>
      </div>
    </footer>
  )
}
