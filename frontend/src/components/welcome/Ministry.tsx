import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, ChevronRight, Handshake } from 'lucide-react'
import { Link } from 'react-router-dom'
import FadeUp from './FadeUp'
import Label from './Label'
import { MinistrySkeleton } from './LoadingSkeleton'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'
import type { Komisi } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const GRADIENTS = [
  'from-ink-900 to-ink-950',
  'from-ink-800 via-ink-900 to-ink-950',
  'from-ink-900 via-gold-950/15 to-ink-950',
  'from-ink-800 to-ink-950',
]

export default function Ministry() {
  const [items, setItems] = useState<Komisi[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<Komisi[]>('/komisi')
      .then(res => setItems(res.data))
      .catch(() => setError('Gagal memuat komisi.'))
      .finally(() => setLoading(false))
  }, [])

  // 4 kartu / 4 kolom — SAMA dengan BidangSection agar ukuran seragam
  const displayItems = loading ? [] : items.slice(0, 4)

  return (
    <section id="komisi" className="py-16 md:py-20 bg-white scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        {loading ? <MinistrySkeleton /> : (
          <>
            {error && (
              <div className="mb-8 p-4 rounded-2xl bg-gold-50/70 border border-gold-200 text-ink-600 text-sm flex items-center gap-3">
                <AlertTriangle size={16} className="text-gold-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <FadeUp className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
              <div>
                <Label>Komisi</Label>
                <h2 className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em]" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}>
                  Komisi <em className="italic gold-text not-italic">Kami</em>
                </h2>
              </div>
              <p className="font-sans text-ink-500 text-[0.9rem] max-w-xs leading-relaxed">
                Melayani setiap generasi dengan kasih dan kebenaran firman Tuhan.
              </p>
            </FadeUp>

            {displayItems.length === 0 ? (
              <div className="text-center py-16">
                <Handshake size={44} className="mx-auto mb-4 text-ink-300" />
                <p className="font-display font-bold text-ink-950 text-xl mb-2">Belum Ada Komisi</p>
                <p className="font-sans text-ink-400 text-sm">Informasi komisi akan segera ditambahkan oleh pengurus gereja.</p>
              </div>
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {displayItems.map((item, i) => {
                const fotoUrl = getImageUrl(item.foto)
                return (
                <Link key={item.id || i} to={`/komisi/${item.id}`} className="block">
                  <motion.div
                    initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, delay: i * 0.08, ease }}
                    className="ministry-card group relative rounded-3xl overflow-hidden cursor-pointer bg-ink-950"
                    style={{ aspectRatio: '3/4' }}
                  >
                    {/* Foto background jika ada */}
                    {fotoUrl ? (
                      <img
                        src={fotoUrl}
                        alt={item.nama}
                        className="absolute inset-0 w-full h-full object-cover ministry-img"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                      />
                    ) : (
                      <div className={`absolute inset-0 bg-gradient-to-br ${GRADIENTS[i % GRADIENTS.length]}`} />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/15 to-transparent" />
                    <div className="absolute inset-0 border-2 border-transparent group-hover:border-gold-500/20 rounded-3xl transition-colors duration-500" />
                    <div className="absolute inset-0 flex flex-col justify-end p-8">
                      <div className="text-4xl mb-4 text-white/60">
                        <Handshake size={40} />
                      </div>
                      <span className="inline-block w-8 h-0.5 bg-gold-600 mb-4" />
                      <h3 className="font-display text-white font-bold leading-tight mb-2" style={{ fontSize: '1.45rem' }}>{item.nama}</h3>
                      {item.deskripsi && (
                        <p className="font-sans text-white/45 text-xs leading-relaxed ministry-text">{item.deskripsi}</p>
                      )}
                    </div>
                  </motion.div>
                </Link>
              )})}
            </div>
            )}

            <div className="text-center mt-14">
              <Link to="/komisi" className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-ink-600 hover:text-gold-700 transition-colors">
                Lihat Semua Komisi <ChevronRight size={14} />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
