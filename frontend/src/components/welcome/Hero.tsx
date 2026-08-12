import { motion } from 'framer-motion'
import { Clock, ArrowRight } from 'lucide-react'
import { scrollToSectionEl } from '@/lib/utils'
import { SITE_NAME } from '@/config/brand'
import ChurchLogo from '@/components/ChurchLogo'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

/**
 * Hero — identitas gereja.
 * Branding (logo, nama gereja, gambar latar) bersifat statis di source code.
 * Ganti file /public/assets/hero.png saat deploy untuk memperbarui latar.
 */
export default function Hero() {
  return (
    <section id="home" className="relative min-h-screen flex flex-col bg-ink-950 overflow-hidden scroll-mt-24">
      {/* Photograph — statis, ganti file saat deploy.
          Varian AVIF/WebP dihasilkan otomatis oleh scripts/optimize-hero.mjs
          (npm run build). Browser memilih format terkecil yang didukung,
          fallback ke hero.png jika varian belum ada. */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-ink-900 via-ink-950 to-ink-950" />
        <picture>
          <source type="image/avif" srcSet="/assets/hero.avif" />
          <source type="image/webp" srcSet="/assets/hero.webp" />
          <img
            src="/assets/hero.png"
            alt={SITE_NAME}
            className="absolute inset-0 w-full h-full object-cover object-center"
            loading="eager"
            fetchPriority="high"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        </picture>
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
        <div className="text-center max-w-6xl mx-auto pt-28 pb-20">

          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="flex items-center justify-center gap-4 mb-10"
          >
            <ChurchLogo
              size={20}
              stroke="#EDBC22"
              className="w-14 h-14 rounded-2xl bg-gold-600/15 border border-gold-500/30 backdrop-blur-sm"
            />
            <div className="text-left leading-none">
              <div className="font-display font-semibold text-white text-[1.35rem] leading-none tracking-tight">
                {SITE_NAME}
              </div>
            </div>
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

          {/* Subheadline */}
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
            <button
              onClick={() => scrollToSectionEl('tentang')}
              className="btn-ghost-light"
            >
              Tentang Kami <ArrowRight size={15} />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
