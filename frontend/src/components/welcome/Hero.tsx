import { motion } from 'framer-motion'
import { Clock, MapPin, BookOpen, ArrowRight } from 'lucide-react'
import { scrollToSectionEl, getImageUrl } from '@/lib/utils'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

interface HeroProps {
  settings?: {
    jam_ibadah_sesi1?: string
    jam_ibadah_sesi2?: string
    lokasi_ibadah?: string
    alamat?: string
    hero_image?: string | null
  } | null
}

export default function Hero({ settings }: HeroProps) {
  return (
    <section id="home" className="relative min-h-screen flex flex-col bg-ink-950 overflow-hidden scroll-mt-24">
      {/* Photograph */}
      <div className="absolute inset-0">
        {getImageUrl(settings?.hero_image) ? (
          <img
            src={getImageUrl(settings?.hero_image)!}
            alt="Sanctuary Gereja DSCM Batu"
            className="w-full h-full object-cover object-center"
            loading="lazy"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-ink-900 via-ink-950 to-ink-950" />
        )}
        {/* Layered cinematic overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/55 via-ink-950/50 to-ink-950/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950/20 to-transparent" />
        {/* Warm gold radial atmosphere */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(202,145,24,0.09) 0%, transparent 68%)',
          }}
        />
      </div>

      {/* Fine dot texture */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(237,188,34,0.06) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center relative z-10 px-6">
        <div className="text-center max-w-6xl mx-auto pt-32 pb-16">

          {/* Overline */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="flex items-center justify-center gap-4 mb-12"
          >
            <span className="h-px w-10 bg-gold-500/50" />
            <span className="font-sans text-gold-400 text-[11px] font-bold tracking-[0.38em] uppercase">
              Gereja Kristen &nbsp;·&nbsp; Kota Batu, Jawa Timur
            </span>
            <span className="h-px w-10 bg-gold-500/50" />
          </motion.div>

          {/* Headline — very large */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.18, ease }}
            className="font-display font-bold text-white tracking-[-0.02em] leading-[0.88] mb-10"
            style={{ fontSize: 'clamp(4rem, 12vw, 9.5rem)' }}
          >
            Berakar, Tumbuh,
            <br />
            <em className="italic gold-shimmer not-italic">dan Berdampak.</em>
          </motion.h1>

          {/* Thin ornamental rule */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.9, delay: 0.55, ease }}
            className="mx-auto mb-10 origin-center"
            style={{
              width: 48,
              height: 1,
              background: 'linear-gradient(to right, transparent, rgba(202,145,24,0.6), transparent)',
            }}
          />

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.45, ease }}
            className="font-sans text-white/52 text-base md:text-[1.1rem] max-w-[480px] mx-auto leading-[1.8] mb-12 font-light"
          >
            Kami menyambut setiap pribadi dan keluarga untuk bertumbuh dalam
            kebenaran firman Tuhan dan memancarkan kasih Kristus.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.62, ease }}
            className="flex flex-wrap justify-center gap-4"
          >
            <button onClick={() => scrollToSectionEl('jadwal')} className="btn-primary">
              <Clock size={16} /> Jadwal Ibadah
            </button>
            <button onClick={() => scrollToSectionEl('berita')} className="btn-primary">
              <BookOpen size={16} /> Lihat Berita
            </button>
            <button
              onClick={() => scrollToSectionEl('tentang')}
              className="btn-ghost-light"
            >
              Tentang Kami <ArrowRight size={15} />
            </button>
          </motion.div>
        </div>
      </div>

      {/* Bottom info strip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.85, ease }}
        className="relative z-10 border-t border-white/7"
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-12 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/7">
          {[
            { Icon: Clock, title: 'Ibadah Raya Minggu', desc: `Sesi I · ${settings?.jam_ibadah_sesi1 || '08.00 WIB'}&nbsp;&nbsp;|&nbsp;&nbsp;Sesi II · ${settings?.jam_ibadah_sesi2 || '17.00 WIB'}` },
            { Icon: MapPin, title: 'Lokasi Sanctuary', desc: settings?.alamat || 'Jl. Raya Batu No. 123, Kota Batu' },
            { Icon: BookOpen, title: 'Sekolah Minggu', desc: 'Setiap Minggu · 08.00 WIB' },
          ].map(({ Icon, title, desc }, i) => (
            <div key={i} className="flex items-center gap-5 px-0 md:px-10 py-7">
              <div className="w-10 h-10 rounded-xl bg-gold-600/12 flex items-center justify-center text-gold-400 shrink-0">
                <Icon size={18} />
              </div>
              <div>
                <div className="font-sans text-white font-semibold text-sm mb-0.5">{title}</div>
                <div
                  className="font-sans text-white/42 text-xs leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: desc }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}
