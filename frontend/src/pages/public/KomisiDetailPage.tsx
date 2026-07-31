import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Info, Users, Calendar, Clock } from 'lucide-react'
import { DetailPageSkeleton } from '@/components/PageSkeleton'
import ExploreNav from '@/components/ExploreNav'
import SEO from '@/components/SEO'
import PublicLayout from '@/components/PublicLayout'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'
import type { Komisi } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function KomisiDetailPage() {
  const { id } = useParams<{ id: string }>()

  const [item, setItem] = useState<Komisi | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    api.get<Komisi>(`/komisi/${id}`)
      .then(res => setItem(res.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <PublicLayout>
        <SEO title="Memuat..." description="" noIndex />
        <DetailPageSkeleton />
      </PublicLayout>
    )
  }

  if (notFound || !item) {
    return (
      <PublicLayout>
        <SEO title="Komisi Tidak Ditemukan" description="Komisi yang Anda cari tidak tersedia atau telah dihapus." noIndex />
        <div className="min-h-[60vh] flex items-center justify-center px-6">
          <div className="text-center max-w-md">
            <p className="text-6xl mb-5">🔍</p>
            <p className="text-ink-950 font-bold text-2xl mb-2">Komisi Tidak Ditemukan</p>
            <p className="text-ink-400 text-base mb-8">Komisi yang Anda cari tidak tersedia atau telah dihapus.</p>
            <Link to="/komisi" className="btn-admin btn-admin-primary">
              ← Kembali ke Komisi
            </Link>
          </div>
        </div>
      </PublicLayout>
    )
  }

  return (
    <PublicLayout>
      <SEO
        title={item.nama}
        description={item.deskripsi ? item.deskripsi.slice(0, 160) + (item.deskripsi.length > 160 ? '...' : '') : `Komisi ${item.nama} di Gereja DSCM Batu`}
        path={`/komisi/${item.id}`}
        image={getImageUrl(item.foto)}
      />
      {/* ── Banner Hero ── */}
      <section className="relative bg-ink-950 overflow-hidden pt-28 pb-16 md:pt-36 md:pb-24">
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
              <Link to="/komisi" className="text-white/50 hover:text-gold-400 transition-colors">Komisi</Link>
              <span className="text-white/30">›</span>
              <span className="text-gold-400 font-medium truncate max-w-[200px]">{item?.nama || '...'}</span>
            </nav>
            <Link to="/" className="inline-flex items-center gap-2 font-sans text-sm font-medium text-white/50 hover:text-gold-400 transition-colors">
              <ArrowLeft size={15} /> Kembali ke Beranda
            </Link>
          </motion.div>

          <div className="flex flex-col md:flex-row md:items-center gap-8">
            {/* Icon / foto */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease }}
              className="w-24 h-24 md:w-28 md:h-28 rounded-3xl flex items-center justify-center shrink-0 bg-white/8 border border-white/12 backdrop-blur-sm overflow-hidden"
            >
              {getImageUrl(item.foto) ? (
                <img
                  src={getImageUrl(item.foto)!}
                  alt={item.nama}
                  className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
              ) : (
                <span className="text-5xl md:text-6xl">{item.icon || '✝️'}</span>
              )}
            </motion.div>

            {/* Text */}
            <div className="flex-1">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1, ease }}
                className="flex items-center gap-3 mb-3"
              >
                <span className="h-px w-6 bg-gold-500/50" />
                <span className="font-sans text-gold-400 text-[10px] font-bold tracking-[0.38em] uppercase">
                  Komisi & Pelayanan
                </span>
                {item.badge && (
                  <>
                    <span className="h-px w-4 bg-gold-500/30" />
                    <span className="font-sans text-gold-500 text-[10px] font-bold tracking-[0.2em] uppercase px-2 py-0.5 rounded-full bg-gold-500/10 border border-gold-500/20">
                      {item.badge}
                    </span>
                  </>
                )}
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.2, ease }}
                className="font-display font-bold text-white leading-[1.08] tracking-[-0.01em]"
                style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.5rem)' }}
              >
                {item.nama}
              </motion.h1>
            </div>
          </div>
        </div>
      </section>

      {/* ── Content ── */}
      <div className="max-w-7xl mx-auto px-6 sm:px-12 -mt-6 relative z-20 pb-20">
        {item.deskripsi && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease }}
            className="bg-white border border-ivory-200 rounded-3xl p-8 md:p-10 mb-6"
          >
            <div className="flex items-center gap-2 mb-5">
              <Info size={16} className="text-gold-600" />
              <h2 className="font-display font-bold text-ink-950 text-lg">Tentang Komisi Ini</h2>
            </div>
            <p className="font-sans text-ink-600 text-base leading-[1.85] whitespace-pre-line">
              {item.deskripsi}
            </p>
          </motion.div>
        )}

        {/* Profil — jika ada */}
        {item.profil && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease }}
            className="bg-white border border-ivory-200 rounded-3xl p-8 md:p-10 mb-6"
          >
            <div className="flex items-center gap-2 mb-5">
              <Users size={16} className="text-gold-600" />
              <h2 className="font-display font-bold text-ink-950 text-lg">Profil & Informasi</h2>
            </div>
            <p className="font-sans text-ink-600 text-base leading-[1.85] whitespace-pre-line">
              {item.profil}
            </p>
          </motion.div>
        )}

        {/* Ketua — placeholder (backend belum memiliki field ini) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease }}
          className="bg-white border border-ivory-200 rounded-3xl p-8 md:p-10 mb-6"
        >
          <div className="flex items-center gap-2 mb-5">
            <Users size={16} className="text-gold-600" />
            <h2 className="font-display font-bold text-ink-950 text-lg">Ketua Komisi</h2>
          </div>
          <div className="p-6 rounded-2xl bg-gold-50/50 border border-gold-100 text-ink-500 text-sm leading-relaxed">
            Informasi ketua komisi ini akan segera ditambahkan oleh pengurus gereja.
          </div>
        </motion.div>

        {/* Jadwal Pelayanan — placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4, ease }}
          className="bg-white border border-ivory-200 rounded-3xl p-8 md:p-10 mb-6"
        >
          <div className="flex items-center gap-2 mb-5">
            <Clock size={16} className="text-gold-600" />
            <h2 className="font-display font-bold text-ink-950 text-lg">Jadwal Pelayanan</h2>
          </div>
          <div className="p-6 rounded-2xl bg-gold-50/50 border border-gold-100 text-ink-500 text-sm leading-relaxed">
            Jadwal pelayanan komisi ini akan segera ditambahkan oleh pengurus gereja.
          </div>
        </motion.div>

        {/* Info tambahan */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.45, ease }}
          className="bg-white border border-ivory-200 rounded-3xl p-8 md:p-10"
        >
          <div className="flex items-center gap-2 mb-6">
            <Calendar size={16} className="text-gold-600" />
            <h2 className="font-display font-bold text-ink-950 text-lg">Informasi Lainnya</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-ivory-50 border border-ivory-200">
              <p className="font-sans text-ink-400 text-xs font-bold uppercase tracking-[0.12em] mb-1">Warna</p>
              <div className="flex items-center gap-2">
                <div
                  className="w-5 h-5 rounded-lg shrink-0"
                  style={{ backgroundColor: item.warna || '#CA9118' }}
                />
                <p className="font-sans text-ink-900 font-medium text-sm">{item.warna || '#CA9118'}</p>
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-ivory-50 border border-ivory-200">
              <p className="font-sans text-ink-400 text-xs font-bold uppercase tracking-[0.12em] mb-1">Border</p>
              <p className="font-sans text-ink-900 font-medium text-sm">{item.border || '—'}</p>
            </div>
          </div>
        </motion.div>
      </div>

      <ExploreNav />
    </PublicLayout>
  )
}
