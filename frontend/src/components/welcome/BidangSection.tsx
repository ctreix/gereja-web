import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, ChevronRight, ClipboardList } from 'lucide-react'
import { Link } from 'react-router-dom'
import FadeUp from './FadeUp'
import Label from './Label'
import { SkeletonBlock } from './LoadingSkeleton'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'
import type { Bidang } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const GRADIENTS = [
  'from-emerald-900 to-emerald-950',
  'from-blue-900 to-blue-950',
  'from-purple-900 to-purple-950',
  'from-rose-900 to-rose-950',
  'from-amber-900 to-amber-950',
  'from-cyan-900 to-cyan-950',
]

export default function BidangSection() {
  const [items, setItems] = useState<Bidang[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<Bidang[]>('/bidang')
      .then(res => setItems(res.data))
      .catch(() => setError('Gagal memuat bidang.'))
      .finally(() => setLoading(false))
  }, [])

  // Revisi klien (2026-10-18): tampilkan SEMUA bidang, kartu SAMA dengan
  // Ministry (Komisi) agar ukuran seragam
  const displayItems = loading ? [] : items

  return (
    <section id="bidang" className="py-16 md:py-20 bg-white scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        {loading ? <BidangSkeleton /> : (
          <>
            {error && (
              <div className="mb-8 p-4 rounded-2xl bg-gold-50/70 border border-gold-200 text-ink-600 text-sm flex items-center gap-3">
                <AlertTriangle size={16} className="text-gold-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <FadeUp className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
              <div>
                <Label>Bidang</Label>
                <h2 className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em]" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}>
                  Bidang <em className="italic gold-text not-italic">Kami</em>
                </h2>
              </div>
              <p className="font-sans text-ink-500 text-[0.9rem] max-w-xs leading-relaxed">
                Melayani dengan hati melalui berbagai bidang yang sesuai dengan panggilan dan talenta.
              </p>
            </FadeUp>

            {displayItems.length === 0 ? (
              <div className="text-center py-16">
                <ClipboardList size={44} className="mx-auto mb-4 text-ink-300" />
                <p className="font-display font-bold text-ink-950 text-xl mb-2">Belum Ada Bidang</p>
                <p className="font-sans text-ink-400 text-sm">Informasi bidang akan segera ditambahkan oleh pengurus gereja.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
                  {displayItems.map((item, i) => {
                    const fotoUrl = getImageUrl(item.foto)
                    return (
                      <Link key={item.id} to={`/bidang/${item.id}`} className="block">
                        <motion.div
                          initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.9, delay: (i % 4) * 0.08, ease }}
                          className="relative rounded-2xl sm:rounded-3xl overflow-hidden group cursor-pointer bg-ink-950"
                          style={{ aspectRatio: '4/5' }}
                        >
                          {fotoUrl ? (
                            <img
                              src={fotoUrl}
                              alt={item.nama}
                              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                            />
                          ) : (
                            <div className={`absolute inset-0 bg-gradient-to-br ${GRADIENTS[i % GRADIENTS.length]}`} />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/88 via-ink-950/15 to-transparent" />
                          <div className="absolute inset-0 border-2 border-transparent group-hover:border-gold-500/22 rounded-2xl sm:rounded-3xl transition-colors duration-500" />
                          <div className="absolute inset-0 flex flex-col justify-end p-4 sm:p-6">
                            {/* Revisi klien (2026-10-18): ikon dihapus — mengganggu foto cover */}
                            <span className="inline-block w-8 h-0.5 bg-gold-600 mb-3" />
                            <h3 className="font-display text-white font-bold leading-tight group-hover:text-gold-300 transition-colors" style={{ fontSize: 'clamp(1rem, 1.7vw, 1.25rem)' }}>
                              {item.nama}
                            </h3>
                            {item.deskripsi && (
                              <p className="hidden sm:block font-sans text-white/45 text-xs leading-relaxed line-clamp-3 mt-2">{item.deskripsi}</p>
                            )}
                            <div className="hidden sm:flex items-center gap-1 text-gold-400 text-[10px] font-bold uppercase tracking-[0.15em] mt-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                              Lihat Detail <ChevronRight size={11} />
                            </div>
                          </div>
                        </motion.div>
                      </Link>
                    )
                  })}
                </div>
                {/* Revisi klien (2026-10-18): tombol "Lihat Semua Bidang" dihapus — semua bidang sudah tampil */}
              </>
            )}
          </>
        )}
      </div>
    </section>
  )
}

// ─── Skeleton ──────────────────────────────────────────────────────────────

function BidangSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-12">
      <SkeletonBlock className="h-12 w-56 mb-16" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonBlock key={i} className="rounded-2xl sm:rounded-3xl" style={{ aspectRatio: '4/5' }} />
        ))}
      </div>
    </div>
  )
}
