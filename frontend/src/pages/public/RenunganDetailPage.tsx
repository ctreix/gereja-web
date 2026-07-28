import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, BookOpen } from 'lucide-react'
import { DetailPageSkeleton } from '@/components/PageSkeleton'
import ExploreNav from '@/components/ExploreNav'
import PublicLayout from '@/components/PublicLayout'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'
import type { RenunganItem } from '@/lib/renunganService'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function RenunganDetailPage() {
  const { id } = useParams<{ id: string }>()

  useEffect(() => {
    document.title = 'Renungan - DSCM Batu'
  }, [])

  const [item, setItem] = useState<RenunganItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return

    api.get<RenunganItem>(`/renungan/${id}`)
      .then(res => {
        setItem(res.data)
        document.title = `${res.data.judul} - DSCM Batu`
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <PublicLayout>
        <DetailPageSkeleton />
      </PublicLayout>
    )
  }

  if (notFound || !item) {
    return (
      <PublicLayout>
        <div className="min-h-[60vh] flex items-center justify-center px-6">
          <div className="text-center max-w-md">
            <p className="text-6xl mb-5">🔍</p>
            <p className="text-ink-950 font-bold text-2xl mb-2">Renungan Tidak Ditemukan</p>
            <p className="text-ink-400 text-base mb-8">Renungan yang Anda cari tidak tersedia atau telah dihapus.</p>
            <Link to="/renungan" className="btn-admin btn-admin-primary">
              ← Kembali ke Renungan
            </Link>
          </div>
        </div>
      </PublicLayout>
    )
  }

  return (
    <PublicLayout>
      {/* ── Banner Hero ── */}
      <section className="relative bg-ink-950 overflow-hidden pt-28 pb-16 md:pt-36 md:pb-24">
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

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12">
          {/* Breadcrumb + Back link */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            <nav className="flex items-center gap-2 text-sm font-sans mb-5">
              <Link to="/" className="text-white/50 hover:text-gold-400 transition-colors">Beranda</Link>
              <span className="text-white/30">›</span>
              <Link to="/renungan" className="text-white/50 hover:text-gold-400 transition-colors">Renungan</Link>
              <span className="text-white/30">›</span>
              <span className="text-gold-400 font-medium truncate max-w-[200px]">{item?.judul || '...'}</span>
            </nav>
            <Link to="/" className="inline-flex items-center gap-2 font-sans text-sm font-medium text-white/50 hover:text-gold-400 transition-colors">
              <ArrowLeft size={15} /> Kembali ke Beranda
            </Link>
          </motion.div>

          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease }}
              className="flex items-center gap-3 mb-5"
            >
              <span className="h-px w-6 bg-gold-500/50" />
              <span className="font-sans text-gold-400 text-[10px] font-bold tracking-[0.38em] uppercase">
                Renungan Rohani
              </span>
              <span className="font-sans text-white/40 text-xs">
                <Calendar size={11} className="inline mr-1" />
                {new Date(item.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.15, ease }}
              className="font-display font-bold text-white leading-[1.08] tracking-[-0.01em]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)' }}
            >
              {item.judul}
            </motion.h1>
          </div>
        </div>
      </section>

      {/* ── Content ── */}
      <div className="max-w-7xl mx-auto px-6 sm:px-12 -mt-6 relative z-20 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25, ease }}
              className="bg-white border border-ivory-200 rounded-3xl p-8 md:p-10"
            >
              {getImageUrl(item.gambar) && (
                <div className="mb-8 rounded-2xl overflow-hidden">
                  <img
                    src={getImageUrl(item.gambar)!}
                    alt={item.judul}
                    className="w-full h-auto max-h-96 object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                </div>
              )}

              <article className="font-sans text-ink-600 text-base md:text-lg leading-[1.9] whitespace-pre-line">
                {item.ringkasan || (
                  <p className="text-ink-400 italic">Tidak ada konten untuk renungan ini.</p>
                )}
              </article>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35, ease }}
              className="bg-white border border-ivory-200 rounded-3xl p-7 lg:sticky lg:top-24"
            >
              <div className="flex items-center gap-2 mb-5">
                <BookOpen size={16} className="text-gold-600" />
                <h2 className="font-display font-bold text-ink-950 text-lg">Renungan Harian</h2>
              </div>

              <div className="flex items-center gap-3 p-4 rounded-2xl bg-gold-50/50 border border-gold-100 mb-6">
                <Calendar size={15} className="text-gold-600 shrink-0" />
                <span className="font-sans text-ink-600 text-sm">
                  {new Date(item.tanggal).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              </div>

              <p className="font-sans text-ink-500 text-sm leading-relaxed">
                Renungan rohani ini diterbitkan untuk membantu jemaat dalam saat teduh
                setiap hari. Baca, renungkan, dan aplikasikan dalam kehidupan sehari-hari.
              </p>

              <Link
                to="/renungan"
                className="flex items-center justify-center gap-2 w-full mt-6 pt-6 border-t border-ivory-200 font-sans text-sm font-semibold text-ink-500 hover:text-gold-700 transition-colors"
              >
                <BookOpen size={13} /> Lihat Semua Renungan
              </Link>
            </motion.div>
          </div>
        </div>
      </div>

      <ExploreNav />
    </PublicLayout>
  )
}
