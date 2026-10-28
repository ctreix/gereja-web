import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Search, Camera } from 'lucide-react'
import { DetailPageSkeleton } from '@/components/PageSkeleton'
import ExploreNav from '@/components/ExploreNav'
import FotoLightbox from '@/components/FotoLightbox'
import OrnamenLatar, { Salib } from '@/components/OrnamenLatar'
import SEO from '@/components/SEO'
import PublicLayout from '@/components/PublicLayout'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'
import type { GaleriAlbum } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

// ─── Main Component ───────────────────────────────────────────────────────────

export default function GaleriDetailPage() {
  const { id } = useParams<{ id: string }>()

  const [album, setAlbum] = useState<GaleriAlbum | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const handlePrev = () => {
    if (!album || lightboxIndex === null) return
    setLightboxIndex(prev => (prev !== null && prev > 0) ? prev - 1 : album.foto.length - 1)
  }

  const handleNext = () => {
    if (!album || lightboxIndex === null) return
    setLightboxIndex(prev => (prev !== null && prev < album.foto.length - 1) ? prev + 1 : 0)
  }

  useEffect(() => {
    if (!id) return
    api.get<GaleriAlbum>(`/galeri/${id}`)
      .then(res => {
        setAlbum(res.data)
      })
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

  if (notFound || !album) {
    return (
      <PublicLayout>
        <SEO title="Album Tidak Ditemukan" description="Album yang Anda cari tidak tersedia atau telah dihapus." noIndex />
        <div className="min-h-[60vh] flex items-center justify-center px-6">
          <div className="text-center max-w-md">
            <Search size={56} className="mx-auto mb-5 text-ink-200" />
            <p className="text-ink-950 font-bold text-2xl mb-2">Album Tidak Ditemukan</p>
            <p className="text-ink-400 text-base mb-8">Album yang Anda cari tidak tersedia atau telah dihapus.</p>
            <Link to="/galeri" className="btn-admin btn-admin-primary">
              ← Kembali ke Galeri
            </Link>
          </div>
        </div>
      </PublicLayout>
    )
  }

  const fotos = album.foto || []

  return (
    <PublicLayout>
      <SEO
        title={album.judul}
        description={album.deskripsi ? album.deskripsi.slice(0, 160) + (album.deskripsi.length > 160 ? '...' : '') : `Album foto ${album.judul} - Gereja DSCM Batu`}
        path={`/galeri/${album.id}`}
        image={getImageUrl(album.cover_image || album.image_url)}
      />
      {/* Lightbox */}
      {lightboxIndex !== null && fotos[lightboxIndex] && (
        <FotoLightbox
          foto={fotos[lightboxIndex]}
          allFotos={fotos}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onPrev={handlePrev}
          onNext={handleNext}
        />
      )}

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
        {/* Revisi klien (2026-10-19): salib watermark emas di sisi kanan banner */}
        <Salib className="absolute right-2 sm:right-[8%] top-1/2 -translate-y-[40%] h-[80%] max-h-[400px] pointer-events-none" />

        {/* Revisi klien (2026-10-26): gradasi & ornamen di pojok agar banner tidak polos hitam */}
        <OrnamenLatar salib={false} banner="kiri" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12">
          <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease }}>
            <nav className="flex items-center gap-2 text-sm font-sans mb-5">
              <Link to="/" className="text-white/50 hover:text-gold-400 transition-colors">Beranda</Link>
              <span className="text-white/30">›</span>
              <Link to="/galeri" className="text-white/50 hover:text-gold-400 transition-colors">Galeri</Link>
              <span className="text-white/30">›</span>
              <span className="text-gold-400 font-medium truncate max-w-[200px]">{album?.judul || '...'}</span>
            </nav>
            <Link to="/" className="inline-flex items-center gap-2 font-sans text-sm font-medium text-white/50 hover:text-gold-400 transition-colors">
              <ArrowLeft size={15} /> Kembali ke Beranda
            </Link>
          </motion.div>

          <div className="max-w-3xl">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease }}
              className="flex items-center gap-3 mb-4"
            >
              <span className="h-px w-6 bg-gold-500/50" />
              <span className="font-sans text-gold-400 text-[10px] font-bold tracking-[0.38em] uppercase">
                Album Foto
              </span>
              <span className="font-sans text-white/40 text-xs">
                {fotos.length} foto
              </span>
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease }}
              className="font-display font-bold text-white leading-[1.08] tracking-[-0.01em]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)' }}
            >
              {album.judul}
            </motion.h1>

            {album.deskripsi && (
              <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3, ease }}
                className="font-sans text-white/45 text-sm md:text-base max-w-xl mt-4 leading-relaxed"
              >
                {album.deskripsi}
              </motion.p>
            )}
          </div>
        </div>
      </section>

      {/* ── Masonry Grid ──
          Revisi klien (2026-10-16): latar area foto tidak lagi krem polos —
          melanjutkan motif gelap banner (kilau emas + pola titik emas) seperti
          header halaman lain, agar foto tampil seperti di galeri pameran. */}
      <section className="relative bg-ink-950 overflow-hidden pb-20 md:pb-24">
        {/* Area ini langsung penuh foto dari atas → salib dipasang di banner */}
        <OrnamenLatar salib={false} />
        <div className="max-w-7xl mx-auto px-6 sm:px-12 relative z-10">
          {fotos.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-3xl p-16 text-center">
              <Camera size={56} className="mx-auto mb-5 text-white/25" />
              <p className="text-white font-bold text-2xl">Belum ada foto dalam album ini</p>
            </div>
          ) : (
            <div className="columns-2 sm:columns-3 lg:columns-4 space-y-4">
              {fotos.map((foto, i) => (
                <motion.button
                  key={foto.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: i * 0.03, ease }}
                  onClick={() => setLightboxIndex(i)}
                  className="break-inside-avoid relative rounded-2xl overflow-hidden bg-white/5 border border-white/10 hover:border-gold-400/60 hover:shadow-[0_6px_28px_rgba(202,145,24,0.18)] transition-all duration-300 cursor-pointer group w-full"
                >
                  <img
                    src={getImageUrl(foto.image_url) || ''}
                    alt={foto.filename}
                    loading="lazy"
                    className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                  <div className="absolute inset-0 bg-gold-600/0 group-hover:bg-gold-600/5 transition-colors duration-300" />
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </section>

      <ExploreNav />
    </PublicLayout>
  )
}
