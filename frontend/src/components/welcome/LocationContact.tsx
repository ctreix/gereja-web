import { MapPin, Phone, Mail, MessageSquare, ExternalLink, Camera, Video, Share2, RefreshCw } from 'lucide-react'
import FadeUp from './FadeUp'
import Label from './Label'
import { SITE_NAME } from '@/config/brand'
import { useInformasiGereja } from '@/contexts/InformasiGerejaContext'

/** True jika URL Google Maps bisa langsung di-embed sebagai iframe. */
const isEmbeddableMap = (url: string): boolean =>
  url.includes('/maps/embed') || url.includes('output=embed') || url.includes('pb=')

const SOCIALS = [
  { key: 'instagram', Icon: Camera, label: 'Instagram' },
  { key: 'facebook', Icon: Share2, label: 'Facebook' },
  { key: 'youtube', Icon: Video, label: 'YouTube' },
  { key: 'whatsapp', Icon: MessageSquare, label: 'WhatsApp' },
] as const

export default function LocationContact() {
  const { data: settings, loading, error, refreshInformasiGereja } = useInformasiGereja()

  const mapUrl = settings?.google_maps || ''
  const embeddable = isEmbeddableMap(mapUrl)

  const socials = SOCIALS
    .map(({ key, Icon, label }) => ({ Icon, label, href: settings?.[key] || '' }))
    .filter(s => s.href && s.href !== '#')

  const hasData = !!(
    settings?.alamat ||
    mapUrl ||
    settings?.nomor_telepon ||
    settings?.email ||
    socials.length > 0
  )

  return (
    <section id="kontak" className="py-16 md:py-20 bg-white scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        <FadeUp className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14">
          <div>
            <Label>Lokasi &amp; Kontak</Label>
            <h2
              className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em]"
              style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}
            >
              Menemukan <em className="italic gold-text not-italic">Kami</em>
            </h2>
          </div>
          <p className="font-sans text-ink-500 text-[0.9rem] max-w-xs leading-relaxed">
            Datang dan rasakan kehangatan persekutuan kami di Kota Batu.
          </p>
        </FadeUp>

        {loading && !settings ? (
          <div className="text-center py-16">
            <div className="inline-block w-10 h-10 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="font-sans text-ink-400 text-sm">Memuat informasi lokasi &amp; kontak...</p>
          </div>
        ) : error && !settings ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">⚠️</div>
            <p className="font-display font-bold text-ink-950 text-xl mb-2">Gagal Memuat Informasi</p>
            <p className="font-sans text-ink-400 text-sm max-w-sm mx-auto mb-6">Data informasi gereja tidak dapat diambil. Periksa koneksi Anda, lalu coba lagi.</p>
            <button
              type="button"
              onClick={() => void refreshInformasiGereja()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink-950 text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-gold-700 hover:-translate-y-0.5 transition-all duration-200"
            >
              <RefreshCw size={13} /> Coba Lagi
            </button>
          </div>
        ) : !hasData ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📍</div>
            <p className="font-display font-bold text-ink-950 text-xl mb-2">Informasi Lokasi Belum Tersedia</p>
            <p className="font-sans text-ink-400 text-sm">Informasi lokasi dan kontak akan diisi oleh pengurus gereja melalui menu Informasi Gereja.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Google Maps */}
            <FadeUp>
              <div className="relative h-full min-h-[340px] rounded-3xl overflow-hidden border border-ivory-200 bg-ivory-100">
                {embeddable ? (
                  <iframe
                    src={mapUrl}
                    title={`Lokasi ${SITE_NAME}`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full border-0"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 bg-gradient-to-br from-ivory-100 to-ivory-200">
                    <div className="w-16 h-16 rounded-2xl bg-gold-600/12 border border-gold-200 flex items-center justify-center text-gold-700 mb-5">
                      <MapPin size={28} />
                    </div>
                    <p className="font-display font-bold text-ink-950 text-lg mb-1.5">{SITE_NAME}</p>
                    {settings?.alamat && (
                      <p className="font-sans text-ink-500 text-sm leading-relaxed max-w-sm mb-6">{settings?.alamat}</p>
                    )}
                    {mapUrl && (
                      <a
                        href={mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink-950 text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-gold-700 hover:-translate-y-0.5 transition-all duration-200"
                      >
                        Buka di Google Maps <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </FadeUp>

            {/* Kontak */}
            <FadeUp delay={0.12}>
              <div className="h-full rounded-3xl bg-ivory-100 border border-ivory-200 p-8 md:p-10 flex flex-col justify-center gap-7">
                <div>
                  <h3 className="font-display font-bold text-ink-950 text-xl md:text-2xl mb-1.5">Kontak Gereja</h3>
                  <p className="font-sans text-ink-400 text-xs">Hubungi kami untuk informasi lebih lanjut.</p>
                </div>

                <ul className="space-y-5">
                  {settings?.alamat && (
                    <li className="flex items-start gap-4">
                      <span className="w-10 h-10 rounded-xl bg-gold-600/12 border border-gold-200 flex items-center justify-center text-gold-700 shrink-0">
                        <MapPin size={17} />
                      </span>
                      <div>
                        <div className="font-sans text-ink-950 text-sm font-semibold mb-0.5">Alamat</div>
                        <div className="font-sans text-ink-500 text-sm leading-relaxed">{settings?.alamat}</div>
                      </div>
                    </li>
                  )}
                  {settings?.nomor_telepon && (
                    <li className="flex items-start gap-4">
                      <span className="w-10 h-10 rounded-xl bg-gold-600/12 border border-gold-200 flex items-center justify-center text-gold-700 shrink-0">
                        <Phone size={17} />
                      </span>
                      <div>
                        <div className="font-sans text-ink-950 text-sm font-semibold mb-0.5">Telepon</div>
                        <a
                          href={`tel:${settings?.nomor_telepon}`}
                          className="font-sans text-ink-500 text-sm leading-relaxed hover:text-gold-700 transition-colors"
                        >
                          {settings?.nomor_telepon}
                        </a>
                      </div>
                    </li>
                  )}
                  {settings?.email && (
                    <li className="flex items-start gap-4">
                      <span className="w-10 h-10 rounded-xl bg-gold-600/12 border border-gold-200 flex items-center justify-center text-gold-700 shrink-0">
                        <Mail size={17} />
                      </span>
                      <div>
                        <div className="font-sans text-ink-950 text-sm font-semibold mb-0.5">Email</div>
                        <a
                          href={`mailto:${settings?.email}`}
                          className="font-sans text-ink-500 text-sm leading-relaxed hover:text-gold-700 transition-colors"
                        >
                          {settings?.email}
                        </a>
                      </div>
                    </li>
                  )}
                </ul>

                {socials.length > 0 && (
                  <div className="flex gap-3">
                    {socials.map(({ Icon, label, href }) => (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className="w-11 h-11 rounded-xl bg-white border border-ivory-200 flex items-center justify-center text-ink-500 hover:text-gold-700 hover:border-gold-300 hover:-translate-y-0.5 transition-all duration-200"
                      >
                        <Icon size={18} />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </FadeUp>
          </div>
        )}
      </div>
    </section>
  )
}
