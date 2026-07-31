import { motion } from 'framer-motion'
import { Clock, MessageSquare, ArrowRight } from 'lucide-react'
import { scrollToSectionEl } from '@/lib/utils'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function CallToAction() {
  const scrollToFooter = () => {
    scrollToSectionEl('page-footer')
  }

  return (
    <section id="kontak" className="relative py-12 md:py-24 bg-ink-950 overflow-hidden scroll-mt-24">
      {/* Subtle gold atmosphere */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 70% 50% at 50% 50%, rgba(202,145,24,0.06) 0%, transparent 70%)',
        }}
      />

      {/* Fine dot texture */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(237,188,34,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12 text-center">
        {/* Overline ornament */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease }}
          className="flex items-center justify-center gap-4 mb-10"
        >
          <span className="h-px w-10 bg-gold-500/40" />
          <span className="font-sans text-gold-400 text-[11px] font-bold tracking-[0.38em] uppercase">
            Bergabung Bersama Kami
          </span>
          <span className="h-px w-10 bg-gold-500/40" />
        </motion.div>

        {/* Headline */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.15, ease }}
          className="font-display font-bold text-white leading-[1.08] tracking-[-0.01em] mb-8"
          style={{ fontSize: 'clamp(2.6rem, 5vw, 4rem)' }}
        >
          Mari Bertumbuh{' '}
          <em className="italic gold-text not-italic">Bersama Kami</em>
        </motion.h2>

        {/* Ornamental rule */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          whileInView={{ opacity: 1, scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.4, ease }}
          className="mx-auto mb-10 origin-center"
          style={{
            width: 48,
            height: 1,
            background: 'linear-gradient(to right, transparent, rgba(202,145,24,0.6), transparent)',
          }}
        />

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.35, ease }}
          className="font-sans text-white/48 text-[1rem] md:text-[1.1rem] max-w-[520px] mx-auto leading-[1.85] mb-14"
        >
          Kami mengundang Anda dan keluarga untuk beribadah, bertumbuh dalam firman Tuhan,
          dan melayani bersama dalam kasih Kristus di Gereja DSCM Batu.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.55, ease }}
          className="flex flex-wrap justify-center gap-4"
        >
          <button onClick={() => scrollToSectionEl('jadwal')} className="btn-primary">
            <Clock size={16} /> Lihat Jadwal Ibadah
          </button>
          <button
            onClick={scrollToFooter}
            className="btn-ghost-light"
          >
            <MessageSquare size={16} /> Hubungi Kami <ArrowRight size={15} />
          </button>
        </motion.div>
      </div>
    </section>
  )
}
