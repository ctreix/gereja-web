import { MapPin, Clock, Phone, Mail, ChevronRight } from 'lucide-react'
import FadeUp from './FadeUp'
import Label from './Label'

interface KontakProps {
  settings?: {
    alamat?: string
    nomor_telepon?: string
    email?: string
    google_maps?: string
    jam_ibadah_sesi1?: string
    jam_ibadah_sesi2?: string
    instagram?: string
    facebook?: string
    youtube?: string
    whatsapp?: string
    nama_gereja?: string
  } | null
}

function getContacts(settings: KontakProps['settings']) {
  return [
    {
      Icon: MapPin,
      title: 'Alamat',
      lines: settings?.alamat ? [settings.alamat] : ['Jl. Raya Batu No. 123', 'Kota Batu, Jawa Timur 65314'],
      href: settings?.google_maps || 'https://maps.google.com/?q=Jl.+Raya+Batu+No.+123+Kota+Batu',
    },
    {
      Icon: Clock,
      title: 'Jam Ibadah',
      lines: [`Sesi I: ${settings?.jam_ibadah_sesi1 || '08.00 WIB'}`, `Sesi II: ${settings?.jam_ibadah_sesi2 || '17.00 WIB'}`],
    },
    {
      Icon: Phone,
      title: 'Telepon',
      lines: [settings?.nomor_telepon || '+62 812-3456-7890'],
    },
    {
      Icon: Mail,
      title: 'Email',
      lines: [settings?.email || 'info@gerejadscmbatu.org'],
    },
  ]
}

export default function Kontak({ settings }: KontakProps) {
  return (
    <section id="kontak" className="py-36 md:py-48 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 lg:gap-32">
          {/* Left — Info */}
          <FadeUp>
            <Label>Hubungi Kami</Label>
            <h2
              className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em] mb-8"
              style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}
            >
              Kami Siap{' '}
              <em className="italic gold-text not-italic">Melayani Anda</em>
            </h2>
            <p className="font-sans text-ink-500 text-[1.05rem] leading-[1.85] max-w-md mb-14">
              Jika Anda memiliki pertanyaan mengenai jadwal ibadah, kegiatan gereja,
              atau pelayanan lainnya, jangan ragu untuk menghubungi kami.
            </p>

            <div className="space-y-6">
              {getContacts(settings).map(({ Icon, title, lines, href }, i) => {
                const content = (
                  <>
                    <div className="w-11 h-11 rounded-xl bg-gold-50 flex items-center justify-center text-gold-600 shrink-0">
                      <Icon size={18} />
                    </div>
                    <div>
                      <div className="font-display font-semibold text-ink-950 text-lg mb-1">{title}</div>
                      {lines.map((line, j) => (
                        <div key={j} className="font-sans text-ink-500 text-sm leading-relaxed">{line}</div>
                      ))}
                    </div>
                  </>
                )
                if (href) {
                  return (
                    <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="flex gap-5 p-5 rounded-2xl hover:bg-ivory-100 transition-colors cursor-pointer group" style={{ textDecoration: 'none' }}>
                      {content}
                    </a>
                  )
                }
                return (
                  <div key={i} className="flex gap-5 p-5 rounded-2xl hover:bg-ivory-100 transition-colors cursor-default">
                    {content}
                  </div>
                )
              })}
            </div>
          </FadeUp>

          {/* Right — Map placeholder / additional info */}
          <FadeUp delay={0.2}>
            <div className="relative">
              <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-[0_24px_80px_rgba(18,18,17,0.10)] bg-ivory-100 flex items-center justify-center">
                <div className="text-center px-8">
                  <div className="text-6xl mb-6">⛪</div>
                  <h3 className="font-display font-bold text-ink-950 text-2xl mb-3">
                    Kunjungi Kami
                  </h3>
                  <p className="font-sans text-ink-500 text-sm leading-relaxed max-w-sm mx-auto mb-6">
                    Gereja DSCM Batu — Jl. Raya Batu No. 123, Kota Batu.
                    Kami menanti kehadiran Anda dalam ibadah dan persekutuan.
                  </p>
                  <a
                    href={settings?.google_maps || 'https://maps.google.com/?q=Jl.+Raya+Batu+No.+123+Kota+Batu'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-sans font-bold text-sm px-6 py-3 rounded-xl bg-ink-950 text-white transition-all duration-250 hover:-translate-y-0.5 hover:shadow-[0_4px_16px_rgba(18,18,17,0.18)] hover:bg-gold-700"
                  >
                    <MapPin size={15} /> Buka di Google Maps
                  </a>
                </div>
              </div>

              {/* Dot decor */}
              <div
                className="absolute -bottom-8 -right-8 w-36 h-36 -z-10"
                style={{
                  backgroundImage: 'radial-gradient(circle, rgba(202,145,24,0.18) 1.5px, transparent 1.5px)',
                  backgroundSize: '14px 14px',
                }}
              />
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  )
}
