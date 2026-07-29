import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, BookOpen } from 'lucide-react'
import { GridPageSkeleton } from '@/components/PageSkeleton'
import ExploreNav from '@/components/ExploreNav'
import PublicLayout from '@/components/PublicLayout'
import { getImageUrl } from '@/lib/utils'
import { getRenungan, type RenunganItem } from '@/lib/renunganService'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function RenunganPage() {
  useEffect(() => {
    document.title = 'Renungan Harian - DSCM Batu'
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'Renungan harian rohani Gereja DSCM Batu.')
  }, [])

  const [items, setItems] = useState<RenunganItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getRenungan()
      .then(data => setItems(data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <PublicLayout>
      {/* ── Small Hero ── */}
      <section className="relative bg-ink-950 overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950/60 via-ink-950/40 to-ink-950" />
          <div className="absolute inset-0" style={{
            background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(202,145,24,0.07) 0%, transparent 68%)',
          }} />
        </div>
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: 'radial-gradient(circle, rgba(237,188,34,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }} />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="flex items-center justify-center gap-4 mb-6"
          >
            <span className="h-px w-8 bg-gold-500/50" />
            <span className="font-sans text-gold-400 text-[10px] font-bold tracking-[0.38em] uppercase">
              Renungan Harian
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
              <span className="text-gold-400 font-medium">Renungan</span>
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
            Saat Teduh{' '}
            <em className="italic gold-shimmer not-italic">Hari Ini</em>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease }}
            className="font-sans text-white/50 text-sm md:text-base max-w-lg mx-auto leading-relaxed"
          >
            Renungan rohani untuk memulai hari Anda bersama firman Tuhan.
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
            <p className="text-6xl mb-5">📖</p>
            <p className="text-ink-950 font-bold text-2xl">Belum ada renungan</p>
            <p className="text-ink-400 mt-3 text-base">
              Renungan harian akan tampil di sini setelah diterbitkan oleh pengurus gereja.
            </p>
          </div>
        )}

        {/* Grid */}
        {!loading && items.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item, i) => {
              const gambarUrl = getImageUrl(item.gambar)
              return (
              <Link key={item.id} to={`/renungan/${item.id}`} className="block">
                <motion.div
                  initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.8, delay: i * 0.08, ease }}
                  className="bg-white border border-ivory-200 rounded-2xl overflow-hidden hover:shadow-[0_8px_32px_rgba(18,18,17,0.08)] hover:-translate-y-1 transition-all duration-400 group"
                >
                  {/* Gambar thumbnail */}
                  {gambarUrl && (
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={gambarUrl}
                        alt={item.judul}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                      />
                    </div>
                  )}
                  <div className="p-8">
                    <div className="w-12 h-12 rounded-2xl bg-gold-50 flex items-center justify-center text-gold-600 mb-6 group-hover:bg-gold-600 group-hover:text-white transition-all duration-400">
                      <BookOpen size={20} />
                    </div>
                    <div className="flex items-center gap-2 text-ink-400 text-xs mb-3">
                      <Calendar size={12} />
                      {new Date(item.tanggal).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </div>
                    <h3 className="font-display font-bold text-ink-950 text-xl leading-snug mb-4 group-hover:text-gold-700 transition-colors">
                      {item.judul}
                    </h3>
                    {item.ringkasan && (
                      <p className="font-sans text-ink-500 text-sm leading-relaxed line-clamp-4">
                        {item.ringkasan}
                      </p>
                    )}
                    <div className="flex items-center gap-1 text-gold-600 text-xs font-bold uppercase tracking-[0.15em] mt-6 opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <BookOpen size={11} /> Baca Selengkapnya
                    </div>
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
