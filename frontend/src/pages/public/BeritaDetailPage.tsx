import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, ChevronRight, Newspaper, Search } from 'lucide-react'
import { DetailPageSkeleton } from '@/components/PageSkeleton'
import ExploreNav from '@/components/ExploreNav'
import SEO from '@/components/SEO'
import PublicLayout from '@/components/PublicLayout'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'
import type { Berita } from '@/types'
import OrnamenLatar from '@/components/OrnamenLatar'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function BeritaDetailPage() {
  const { id } = useParams<{ id: string }>()

  const [item, setItem] = useState<Berita | null>(null)
  const [related, setRelated] = useState<Berita[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return

    // Fetch detail berita
    api.get<Berita>(`/berita/${id}`)
      .then(res => {
        setItem(res.data)
      })
      .catch(() => setNotFound(true))

    // Fetch berita terkait (terpisah agar error tidak mengganggu detail)
    api.get<Berita[]>('/berita')
      .then(res => {
        setRelated(
          res.data
            .filter((b: Berita) => b.status === 'publish' && b.id !== Number(id))
            .slice(0, 3)
        )
      })
      .catch(() => {}) // ignore — related news is optional
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <PublicLayout>
        <SEO title="Memuat Berita..." description="" noIndex />
        <DetailPageSkeleton />
      </PublicLayout>
    )
  }

  if (notFound || !item) {
    return (
      <PublicLayout>
        <SEO title="Berita Tidak Ditemukan" description="Berita yang Anda cari tidak tersedia atau telah dihapus." noIndex />
        <div className="min-h-[60vh] flex items-center justify-center px-6">
          <div className="text-center max-w-md">
            <Search size={56} className="mx-auto mb-5 text-ink-200" />
            <p className="text-ink-950 font-bold text-2xl mb-2">Berita Tidak Ditemukan</p>
            <p className="text-ink-400 text-base mb-8">Berita yang Anda cari tidak tersedia atau telah dihapus.</p>
            <Link to="/berita" className="btn-admin btn-admin-primary">
              ← Kembali ke Berita
            </Link>
          </div>
        </div>
      </PublicLayout>
    )
  }

  const WARNA: Record<string, string> = {
    Pengumuman: 'bg-gold-50 text-gold-700 border border-gold-200',
    Event: 'bg-ivory-200 text-ink-600 border border-ivory-300',
    Sosial: 'bg-ivory-300 text-ink-700 border border-ivory-400',
    Misi: 'bg-gold-50/60 text-gold-800 border border-gold-200',
    Lainnya: 'bg-ivory-100 text-ink-500 border border-ivory-200',
  }

  return (
    <PublicLayout>
      <SEO
        title={item.judul}
        description={item.isi_berita ? item.isi_berita.slice(0, 160) + (item.isi_berita.length > 160 ? '...' : '') : item.judul}
        path={`/berita/${item.id}`}
        image={getImageUrl(item.thumbnail)}
        publishedTime={item.created_at}
        noIndex={false}
      />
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

        {/* Revisi klien (2026-10-26): gradasi & ornamen di pojok agar banner tidak polos hitam */}
        <OrnamenLatar salib={false} banner="kiri" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12">
          {/* Breadcrumb + Back link */}
          <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease }}>
            <nav className="flex items-center gap-2 text-sm font-sans mb-5">
              <Link to="/" className="text-white/50 hover:text-gold-400 transition-colors">Beranda</Link>
              <span className="text-white/30">›</span>
              <Link to="/berita" className="text-white/50 hover:text-gold-400 transition-colors">Berita</Link>
              <span className="text-white/30">›</span>
              <span className="text-gold-400 font-medium truncate max-w-[200px]">{item?.judul || '...'}</span>
            </nav>
            <Link to="/" className="inline-flex items-center gap-2 font-sans text-sm font-medium text-white/50 hover:text-gold-400 transition-colors">
              <ArrowLeft size={15} /> Kembali ke Beranda
            </Link>
          </motion.div>

          <div className="max-w-3xl">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease }}
              className="flex items-center gap-3 mb-5"
            >
              <span className="h-px w-6 bg-gold-500/50" />
              <span className={`font-sans text-[9.5px] font-bold tracking-[0.2em] uppercase px-3 py-1.5 rounded-full ${WARNA[item.kategori] || WARNA.Lainnya}`}>
                {item.kategori}
              </span>
              <span className="font-sans text-white/40 text-xs">
                <Calendar size={11} className="inline mr-1" />
                {new Date(item.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease }}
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
            {/* Thumbnail — di bawah judul, bukan background hero */}
            {getImageUrl(item.thumbnail) && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.15, ease }}
                className="mb-6 overflow-hidden rounded-3xl border border-ivory-200 shadow-[0_4px_24px_rgba(18,18,17,0.06)]"
              >
                <img
                  src={getImageUrl(item.thumbnail)!}
                  alt={item.judul}
                  className="w-full h-full object-cover"
                  loading="eager"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25, ease }}
              className="bg-white border border-ivory-200 rounded-3xl p-8 md:p-10"
            >
              <article className="prose prose-ink max-w-none">
                {item.isi_berita ? (
                  <div className="font-sans text-ink-600 text-base md:text-lg leading-[1.9] whitespace-pre-line">
                    {item.isi_berita}
                  </div>
                ) : (
                  <p className="font-sans text-ink-400 italic">Tidak ada konten untuk berita ini.</p>
                )}
              </article>
            </motion.div>
          </div>

          {/* Sidebar — Berita Terkait */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35, ease }}
              className="bg-white border border-ivory-200 rounded-3xl p-7 lg:sticky lg:top-24"
            >
              <div className="flex items-center gap-2 mb-5">
                <Newspaper size={16} className="text-gold-600" />
                <h2 className="font-display font-bold text-ink-950 text-lg">Berita Terkait</h2>
              </div>

              {related.length === 0 ? (
                <p className="font-sans text-ink-400 text-sm italic">Belum ada berita terkait.</p>
              ) : (
                <div className="space-y-4">
                  {related.map((r, i) => (
                    <Link key={r.id} to={`/berita/${r.id}`} className="block group">
                      <div className="p-4 rounded-2xl hover:bg-ivory-100 transition-colors -mx-2">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`font-sans text-[8px] font-bold tracking-[0.2em] uppercase px-2 py-0.5 rounded-full ${WARNA[r.kategori] || WARNA.Lainnya}`}>
                            {r.kategori}
                          </span>
                          <span className="font-sans text-ink-400 text-[10px]">
                            {new Date(r.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}
                          </span>
                        </div>
                        <h3 className="font-display font-semibold text-ink-950 text-sm leading-snug group-hover:text-gold-700 transition-colors line-clamp-2">
                          {r.judul}
                        </h3>
                        <div className="flex items-center gap-1 text-gold-600 text-[9px] font-bold uppercase tracking-[0.15em] mt-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                          Baca <ChevronRight size={10} />
                        </div>
                      </div>
                      {i < related.length - 1 && <div className="border-t border-ivory-100 mx-2" />}
                    </Link>
                  ))}
                </div>
              )}

              <Link
                to="/berita"
                className="flex items-center justify-center gap-2 w-full mt-5 pt-5 border-t border-ivory-200 font-sans text-sm font-semibold text-ink-500 hover:text-gold-700 transition-colors"
              >
                Lihat Semua Berita <ChevronRight size={13} />
              </Link>
            </motion.div>
          </div>
        </div>
      </div>

      <ExploreNav />
    </PublicLayout>
  )
}
