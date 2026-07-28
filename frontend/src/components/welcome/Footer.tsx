import { Camera, MessageSquare, Video, ChevronRight, MapPin, Clock, Phone, Mail } from 'lucide-react'

interface FooterProps {
  settings?: {
    nama_gereja?: string
    alamat?: string
    nomor_telepon?: string
    email?: string
    instagram?: string
    facebook?: string
    youtube?: string
    whatsapp?: string
    deskripsi_singkat?: string
  } | null
}

const links = [
  { label: 'Tentang Kami', href: '#about' },
  { label: 'Jadwal Ibadah', href: '#schedule' },
  { label: 'Komisi & Pelayanan', href: '#ministry' },
  { label: 'Berita & Pengumuman', href: '#news' },
  { label: 'Renungan Rohani', href: '#articles' },
  { label: 'Galeri Jemaat', href: '#gallery' },
]

export default function Footer({ settings }: FooterProps) {
  return (
    <footer className="bg-ink-950 border-t border-white/5 pt-24 pb-10">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-14 mb-20">

          {/* Brand */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-4 mb-7">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-gold-600 shadow-[0_4px_16px_rgba(202,145,24,0.30)]">
                <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
                  <path d="M9 1v16M1 9h16" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
                </svg>
              </div>
              <div>
              <div className="font-display font-semibold text-[1.25rem] text-white leading-none">Gereja {settings?.nama_gereja || 'DSCM Batu'}</div>
              <div className="font-sans text-gold-500 text-[9px] tracking-[0.32em] uppercase font-bold mt-1">Kota Batu, Jawa Timur</div>
              </div>
            </div>
            <p className="font-sans text-white/36 text-sm leading-[1.8] max-w-[280px] mb-9">
              {settings?.deskripsi_singkat || 'Rumah rohani bagi setiap pribadi dan keluarga untuk berakar, bertumbuh, dan berdampak bagi Kota Batu.'}
            </p>
            <div className="flex gap-3">
              {[
                { Icon: Camera, href: settings?.instagram || '#', label: 'Instagram' },
                { Icon: MessageSquare, href: settings?.whatsapp || '#', label: 'WhatsApp' },
                { Icon: Video, href: settings?.youtube || '#', label: 'YouTube' },
              ].map(({ Icon, href, label }, i) => (
                <a key={i} href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={label}
                  className="w-10 h-10 rounded-xl bg-white/5 border border-white/7 flex items-center justify-center text-white/32 hover:text-white hover:border-gold-500/35 hover:bg-white/8 transition-all duration-300">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <h4 className="font-display font-semibold text-[1.05rem] text-white mb-7 flex items-center gap-3">
              <span className="h-px w-5 bg-gold-600" /> Navigasi
            </h4>
            <ul className="space-y-3.5">
              {links.map(l => (
                <li key={l.label}>
                  <a href={l.href}
                    className="font-sans text-sm text-white/36 hover:text-gold-400 flex items-center gap-2.5 transition-colors duration-200 group">
                    <ChevronRight size={11} className="text-gold-700/40 group-hover:text-gold-500 transition-colors shrink-0" />
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4">
            <h4 className="font-display font-semibold text-[1.05rem] text-white mb-7 flex items-center gap-3">
              <span className="h-px w-5 bg-gold-600" /> Kontak &amp; Lokasi
            </h4>
            <ul className="space-y-5">
              {[
                { Icon: MapPin, text: settings?.alamat || 'Jl. Raya Batu No. 123, Kota Batu, Jawa Timur 65314' },
                { Icon: Clock, text: 'Sekretariat: Selasa – Sabtu · 08.00 – 16.00 WIB' },
                { Icon: Phone, text: settings?.nomor_telepon || '+62 812-3456-7890' },
                { Icon: Mail, text: settings?.email || 'info@gerejadscmbatu.org' },
              ].map(({ Icon, text }, i) => (
                <li key={i} className="flex items-start gap-3.5">
                  <Icon size={14} className="text-gold-600 shrink-0 mt-0.5" />
                  <span className="font-sans text-white/36 text-sm leading-[1.7]">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Ornamental divider */}
        <div className="sacred-divider mb-9">✦ Gereja DSCM Batu ✦</div>

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-3">
          <span className="font-sans text-white/20 text-xs">
            &copy; {new Date().getFullYear()} Gereja {settings?.nama_gereja || 'DSCM Batu'}. Semua hak dilindungi.
          </span>
          <span className="font-display italic text-gold-700/45 text-[0.95rem]">
            &ldquo;Bertumbuh bersama dalam kasih Kristus.&rdquo;
          </span>
        </div>
      </div>
    </footer>
  )
}
