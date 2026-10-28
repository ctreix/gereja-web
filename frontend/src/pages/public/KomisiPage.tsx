import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ChevronRight, Handshake } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GridPageSkeleton } from '@/components/PageSkeleton'
import ExploreNav from '@/components/ExploreNav'
import PublicLayout from '@/components/PublicLayout'
import { getImageUrl, sortKomisi } from '@/lib/utils'
import { BRAND_SHORT } from '@/config/brand'
import api from '@/lib/api'
import type { Komisi } from '@/types'
import OrnamenLatar from '@/components/OrnamenLatar'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const GRADIENTS = [
  'from-ink-900 to-ink-950',
  'from-ink-800 via-ink-900 to-ink-950',
  'from-ink-900 via-gold-950/15 to-ink-950',
  'from-ink-800 to-ink-950',
  'from-ink-900 via-gold-950/8 to-ink-950',
  'from-ink-850 to-ink-950',
]

export default function KomisiPage() {
  useEffect(() => {
    document.title = `Komisi - ${BRAND_SHORT}`
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'Komisi yang ada di Gereja DSCM Batu.')
  }, [])

  const [items, setItems] = useState<Komisi[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<Komisi[]>('/komisi')
      .then(res => setItems(sortKomisi(res.data)))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <PublicLayout>
      {/* ── Small Hero ── */}
      <section className="relative bg-ink-950 overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950/60 via-ink-950/40 to-ink-950" />
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(202,145,24,0.07) 0%, transparent 68%)',
            }}
          />
        </div>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(237,188,34,0.04) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        {/* Revisi klien (2026-10-26): gradasi & ornamen di pojok agar banner tidak polos hitam */}
        <OrnamenLatar salib={false} banner="tengah" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="flex items-center justify-center gap-4 mb-6"
          >
            <span className="h-px w-8 bg-gold-500/50" />
            <span className="font-sans text-gold-400 text-[10px] font-bold tracking-[0.38em] uppercase">
              Melayani Setiap Generasi
            </span>
            <span className="h-px w-8 bg-gold-500/50" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            <nav className="flex items-center gap-2 text-sm font-sans mb-5">
              <Link to="/" className="text-white/50 hover:text-gold-400 transition-colors">Beranda</Link>
              <span className="text-white/30">›</span>
              <span className="text-gold-400 font-medium">Komisi</span>
            </nav>
            <Link to="/" className="inline-flex items-center gap-2 font-sans text-sm font-medium text-white/50 hover:text-gold-400 transition-colors">
              <ArrowLeft size={15} /> Kembali ke Beranda
            </Link>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease }}
            className="font-display font-bold text-white leading-[1.08] tracking-[-0.01em] mb-5"
            style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}
          >
            Komisi
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease }}
            className="font-sans text-white/50 text-sm md:text-base max-w-lg mx-auto leading-relaxed"
          >
            Melayani setiap generasi dengan kasih dan kebenaran firman Tuhan.
          </motion.p>
        </div>
      </section>

      {/* ── Content ── */}
      <div className="max-w-7xl mx-auto px-6 sm:px-12 -mt-8 relative z-20 pb-16">
        {/* Loading */}
        {loading && (
          <GridPageSkeleton count={6} />
        )}

        {/* Empty */}
        {!loading && items.length === 0 && (
          <div className="bg-white border border-ivory-200 rounded-2xl p-14 text-center">
            <Handshake size={56} className="mx-auto mb-5 text-ink-200" />
            <p className="text-ink-950 font-bold text-2xl">Belum ada data komisi</p>
            <p className="text-ink-400 mt-3 text-lg">
              Informasi komisi akan tampil di sini setelah diinput oleh pengurus gereja.
            </p>
          </div>
        )}

        {/* Grid */}
        {!loading && items.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item, i) => {
              const fotoUrl = getImageUrl(item.foto)
              return (
              <Link key={item.id} to={`/komisi/${item.id}`} className="block">
                <motion.div
                  initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.9, delay: i * 0.08, ease }}
                  className="relative rounded-3xl overflow-hidden group cursor-pointer bg-ink-950"
                  style={{ aspectRatio: '3/4' }}
                >
                  {/* Foto background jika ada */}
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
                  <div className="absolute inset-0 border-2 border-transparent group-hover:border-gold-500/22 rounded-3xl transition-colors duration-500" />

                  <div className="absolute inset-0 flex flex-col justify-end p-8">
                    {/* Icon */}
                    <div className="text-4xl mb-5 transition-transform duration-500 group-hover:scale-110 group-hover:-translate-y-1 text-white/60">
                      <Handshake size={40} />
                    </div>
                    <span className="inline-block w-8 h-0.5 bg-gold-600 mb-4" />
                    <h3
                      className="font-display text-white font-bold leading-tight mb-3 group-hover:text-gold-300 transition-colors"
                      style={{ fontSize: '1.45rem' }}
                    >
                      {item.nama}
                    </h3>
                    {item.deskripsi && (
                      <>
                        <p className="font-sans text-white/45 text-xs leading-relaxed line-clamp-3 mb-4">
                          {item.deskripsi}
                        </p>
                        <div className="flex items-center gap-1 text-gold-400 text-[10px] font-bold uppercase tracking-[0.15em] opacity-0 group-hover:opacity-100 transition-all duration-300">
                          Lihat Detail <ChevronRight size={11} />
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              </Link>
            )})}
          </div>
        )}
      </div>

      <ExploreNav />
    </PublicLayout>
  )
}
