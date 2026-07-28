import { motion } from 'framer-motion'
import FadeUp from './FadeUp'
import Label from './Label'
import type { Komisi } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const GRADIENTS = [
  'from-amber-900/80 to-amber-950/90',
  'from-indigo-900/80 to-indigo-950/90',
  'from-emerald-900/80 to-emerald-950/90',
  'from-rose-900/80 to-rose-950/90',
]

const FALLBACK_ITEMS = [
  { nama: 'Ibadah Raya & Penyembahan', icon: '🔥', deskripsi: 'Pengalaman ibadah yang intim dan penuh hadirat Tuhan setiap hari Minggu.' },
  { nama: 'Youth Impact', icon: '🌟', deskripsi: 'Generasi muda yang bersemangat, kreatif, dan berdampak bagi kota Batu.' },
  { nama: 'Esther Ministry', icon: '🕊️', deskripsi: 'Komunitas wanita yang saling mendukung dalam iman, kasih, dan pelayanan.' },
  { nama: 'Joy Kids', icon: '👑', deskripsi: 'Sekolah Minggu dan pembinaan rohani anak yang menyenangkan.' },
]

interface MinistryProps {
  items: Komisi[]
  loading?: boolean
}

export default function Ministry({ items, loading }: MinistryProps) {
  if (loading) {
    return (
      <section id="ministry" className="py-36 md:py-48 bg-white">
        <div className="max-w-7xl mx-auto px-6 sm:px-12">
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-gold-600 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      </section>
    )
  }

  const displayItems = items.length > 0 ? items.slice(0, 4) : FALLBACK_ITEMS

  return (
    <section id="ministry" className="py-36 md:py-48 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        <FadeUp className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <Label>Komisi & Pelayanan</Label>
            <h2
              className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em]"
              style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}
            >
              Pelayanan{' '}
              <em className="italic gold-text not-italic">Kami</em>
            </h2>
          </div>
          <p className="font-sans text-ink-500 text-[0.9rem] max-w-xs leading-relaxed">
            Melayani setiap generasi dengan kasih dan kebenaran firman Tuhan.
          </p>
        </FadeUp>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {displayItems.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: i * 0.08, ease }}
              className="ministry-card group relative rounded-3xl overflow-hidden cursor-pointer bg-ink-950"
              style={{ aspectRatio: '3/4' }}
            >
              {/* Background gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${GRADIENTS[i % GRADIENTS.length]}`} />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/15 to-transparent" />
              <div className="absolute inset-0 border-2 border-transparent group-hover:border-gold-500/20 rounded-3xl transition-colors duration-500" />

              <div className="absolute inset-0 flex flex-col justify-end p-8">
                {/* Icon */}
                <div className="text-4xl mb-4">{item.icon || '✝️'}</div>
                <span className="inline-block w-8 h-0.5 bg-gold-600 mb-4" />
                <h3
                  className="font-display text-white font-bold leading-tight mb-2"
                  style={{ fontSize: '1.45rem' }}
                >
                  {item.nama}
                </h3>
                {item.deskripsi && (
                  <p className="font-sans text-white/45 text-xs leading-relaxed ministry-text">
                    {item.deskripsi}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
