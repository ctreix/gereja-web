import { MapPin, ExternalLink, RefreshCw, AlertTriangle, Mail } from 'lucide-react'
import SocialIcon, { type SocialPlatform } from '@/components/SocialIcon'
import FadeUp from './FadeUp'
import Label from './Label'
import ContactActionButtons from '@/components/ContactActionButtons'
import { SITE_NAME } from '@/config/brand'
import { useInformasiGereja } from '@/contexts/InformasiGerejaContext'
import { normalizeSocialUrl, toMapEmbedUrl, toWaLink } from '@/lib/utils'

// WhatsApp TIDAK ada di row sosial — sudah tampil sebagai tombol CTA
// "Chat WhatsApp" di atasnya (menghindari duplikasi).
const SOCIALS: ReadonlyArray<{ key: 'instagram' | 'facebook' | 'youtube'; platform: SocialPlatform; label: string }> = [
  { key: 'instagram', platform: 'instagram', label: 'Instagram' },
  { key: 'facebook', platform: 'facebook', label: 'Facebook' },
  { key: 'youtube', platform: 'youtube', label: 'YouTube' },
]

export default function LocationContact() {
  const { data: settings, loading, error, refreshInformasiGereja } = useInformasiGereja()

  const mapUrl = settings?.google_maps || ''
  // URL embed peta (iframe) — maps.google.com/?q=... otomatis dikonversi agar
  // peta tampil langsung; URL yang tidak bisa di-embed jatuh ke kartu fallback.
  const embedUrl = toMapEmbedUrl(mapUrl)
  const embeddable = !!embedUrl

  // WhatsApp tampil sebagai CTA utama (tombol "Chat WhatsApp"), bukan ikon row sosial
  const whatsappUrl = toWaLink(settings?.whatsapp)
  const socials = SOCIALS
    .map(({ key, platform, label }) => ({ platform, label, href: normalizeSocialUrl(settings?.[key]) }))
    .filter(s => s.href)

  const hasData = !!(
    settings?.alamat ||
    mapUrl ||
    whatsappUrl ||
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
              Hubungi <em className="italic gold-text not-italic">Kami</em>
            </h2>
          </div>
          <p className="font-sans text-ink-500 text-[0.9rem] max-w-xs leading-relaxed">
            Temukan kami di Kota Batu, atau hubungi tim kami untuk informasi ibadah dan pelayanan.
          </p>
        </FadeUp>

        {loading && !settings ? (
          <div className="text-center py-16">
            <div className="inline-block w-10 h-10 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="font-sans text-ink-400 text-sm">Memuat informasi lokasi &amp; kontak...</p>
          </div>
        ) : error && !settings ? (
          <div className="text-center py-16">
            <AlertTriangle size={44} className="mx-auto mb-4 text-ink-300" />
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
            <MapPin size={44} className="mx-auto mb-4 text-ink-300" />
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
                    src={embedUrl}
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
                  <p className="font-sans text-ink-400 text-xs">Tim kami siap membantu Anda — jangan ragu untuk menghubungi kami.</p>
                </div>

                {settings?.alamat && (
                  <div className="flex items-start gap-4">
                    <span className="w-10 h-10 rounded-xl bg-gold-600/12 border border-gold-200 flex items-center justify-center text-gold-700 shrink-0">
                      <MapPin size={17} />
                    </span>
                    <div>
                      <div className="font-sans text-ink-950 text-sm font-semibold mb-0.5">Alamat</div>
                      <div className="font-sans text-ink-500 text-sm leading-relaxed">{settings?.alamat}</div>
                    </div>
                  </div>
                )}

                {settings?.email && (
                  <div className="flex items-start gap-4">
                    <span className="w-10 h-10 rounded-xl bg-gold-600/12 border border-gold-200 flex items-center justify-center text-gold-700 shrink-0">
                      <Mail size={17} />
                    </span>
                    <div>
                      <div className="font-sans text-ink-950 text-sm font-semibold mb-0.5">Email</div>
                      <a
                        href={`mailto:${settings.email}`}
                        className="font-sans text-ink-500 text-sm leading-relaxed hover:text-gold-700 transition-colors"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </div>
                )}

                {/* Jarak gap-7 (28px) = sama seperti saat blok ini masih sibling card */}
                <ContactActionButtons
                  whatsapp={settings?.whatsapp}
                  className="gap-7"
                />

                {socials.length > 0 && (
                  <div className="pt-1">
                    <p className="font-sans text-ink-400 text-[0.7rem] uppercase tracking-[0.08em] mb-3.5">Ikuti Kami di Media Sosial</p>
                    <div className="flex gap-3">
                      {socials.map(({ platform, label, href }) => (
                        <a
                          key={label}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={label}
                          className="w-11 h-11 rounded-xl bg-white border border-ivory-200 flex items-center justify-center text-ink-500 hover:text-gold-700 hover:border-gold-300 hover:-translate-y-0.5 transition-all duration-200"
                        >
                          <SocialIcon platform={platform} size={18} />
                        </a>
                      ))}
                    </div>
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
