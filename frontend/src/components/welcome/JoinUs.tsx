import { type MouseEvent } from 'react'
import { Clock, MapPin, Phone, Mail } from 'lucide-react'
import FadeUp from './FadeUp'
import { scrollToSection } from '@/lib/utils'

interface JoinUsProps {
  settings?: {
    nomor_telepon?: string
    email?: string
    alamat?: string
    jam_ibadah_sesi1?: string
    jam_ibadah_sesi2?: string
  } | null
}

export default function JoinUs({ settings }: JoinUsProps) {
  return (
    <section id="join" className="py-36 md:py-52 bg-ivory-100">
      <div className="max-w-4xl mx-auto px-6 sm:px-12 text-center">
        <FadeUp>
          <div className="sacred-divider mb-14">✦ Bergabunglah Bersama Kami ✦</div>

          <h2
            className="font-display font-bold text-ink-950 leading-[1.04] tracking-[-0.02em] mb-8"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)' }}
          >
            Temukan Komunitas
            <br />
            <em className="italic gold-text not-italic">Rohani Anda</em>
          </h2>

          <p className="font-sans text-ink-500 text-base md:text-[1.05rem] max-w-xl mx-auto leading-[1.85] mb-14">
            Kami dengan sukacita menyambut Anda untuk hadir dalam ibadah dan bergabung
            dalam komunitas iman yang hangat dan penuh kasih.
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-20">
            <a href="#jadwal" onClick={(e: MouseEvent<HTMLAnchorElement>) => scrollToSection(e, 'jadwal')} className="btn-primary" style={{ padding: '17px 36px', fontSize: '0.95rem' }}>
              <Clock size={18} /> Jadwal Ibadah Minggu Ini
            </a>
            <a href="#tentang" onClick={(e: MouseEvent<HTMLAnchorElement>) => scrollToSection(e, 'tentang')} className="btn-ghost-dark" style={{ padding: '17px 36px', fontSize: '0.95rem' }}>
              Pelajari Selengkapnya
            </a>
          </div>

          {/* Contact row */}
          <div className="flex flex-wrap justify-center gap-10 pt-12 border-t border-ivory-200">
            {[
              { Icon: Phone, label: settings?.nomor_telepon || '+62 812-3456-7890' },
              { Icon: Mail, label: settings?.email || 'info@gerejadscmbatu.org' },
              { Icon: MapPin, label: settings?.alamat || 'Jl. Raya Batu No. 123, Kota Batu' },
            ].map(({ Icon, label }) => (
              <div key={label} className="flex items-center gap-2.5 text-ink-500 text-sm font-sans">
                <Icon size={14} className="text-gold-600 shrink-0" />
                {label}
              </div>
            ))}
          </div>
        </FadeUp>
      </div>
    </section>
  )
}
