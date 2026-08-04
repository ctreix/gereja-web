import { type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { Camera, MessageSquare, Video, Share2, ChevronRight, MapPin, Phone, Mail } from 'lucide-react'
import { useLandingNavigation } from '@/hooks/useLandingNavigation'
import { scrollToSectionEl } from '@/lib/utils'
import { SITE_NAME } from '@/config/brand'
import ChurchLogo from '@/components/ChurchLogo'
import { useInformasiGereja } from '@/contexts/InformasiGerejaContext'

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
  const { data: settings, loading, error } = useInformasiGereja()

  const socials = [
    { Icon: Camera, href: settings?.instagram || '', label: 'Instagram' },
    { Icon: Share2, href: settings?.facebook || '', label: 'Facebook' },
    { Icon: Video, href: settings?.youtube || '', label: 'YouTube' },
    { Icon: MessageSquare, href: settings?.whatsapp || '', label: 'WhatsApp' },
  ].filter(s => s.href && s.href !== '#')

  const contacts = [
    { Icon: MapPin, text: settings?.alamat },
    { Icon: Phone, text: settings?.nomor_telepon },
    { Icon: Mail, text: settings?.email },
  ].filter((c): c is { Icon: typeof MapPin; text: string } => !!c.text)

  return (
    <footer id="page-footer" className="bg-ink-950 border-t border-white/5 pt-24 pb-10">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-14 mb-20">

          {/* Brand */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-4 mb-7">
              <ChurchLogo
                size={16}
                className="w-11 h-11 rounded-xl bg-gold-600 shadow-[0_4px_16px_rgba(202,145,24,0.30)]"
              />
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
              <div className="flex gap-3">
                {socials.map(({ Icon, href, label }) => (
                  <a key={label} href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/7 flex items-center justify-center text-white/32 hover:text-white hover:border-gold-500/35 hover:bg-white/8 transition-all duration-300">
                    <Icon size={16} />
                  </a>
                ))}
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

          {/* Contact */}
          <div className="md:col-span-4">
            <h4 className="font-display font-semibold text-[1.05rem] text-white mb-7 flex items-center gap-3">
              <span className="h-px w-5 bg-gold-600" /> Kontak &amp; Lokasi
            </h4>
            {contacts.length > 0 ? (
              <ul className="space-y-5">
                {contacts.map(({ Icon, text }, i) => (
                  <li key={i} className="flex items-start gap-3.5">
                    <Icon size={14} className="text-gold-600 shrink-0 mt-0.5" />
                    <span className="font-sans text-white/36 text-sm leading-[1.7]">{text}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-sans text-white/36 text-sm leading-[1.7]">
                {loading ? 'Memuat informasi kontak...' : error ? 'Informasi kontak tidak dapat dimuat.' : 'Informasi kontak akan segera tersedia.'}
              </p>
            )}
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
