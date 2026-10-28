import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ChevronRight, Search, Sparkles } from 'lucide-react'
import { DetailPageSkeleton } from '@/components/PageSkeleton'
import ExploreNav from '@/components/ExploreNav'
import SEO from '@/components/SEO'
import PublicLayout from '@/components/PublicLayout'
import OrnamenLatar from '@/components/OrnamenLatar'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'
import type { EventGereja } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

/**
 * Detail Event Gereja (revisi klien 2026-10-28) — dibuka dari kartu di beranda.
 * Pola sama dengan detail Berita: banner gelap, cover utuh, deskripsi, dan
 * daftar event lain di samping.
 */
export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>()

  const [item, setItem] = useState<EventGereja | null>(null)
  const [lainnya, setLainnya] = useState<EventGereja[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true); setNotFound(false)
    Promise.all([
      api.get<EventGereja>(`/event/${id}`).then(res => setItem(res.data)).catch(() => setNotFound(true)),
      api.get<EventGereja[]>('/event')
        .then(res => setLainnya(res.data.filter(e => e.id !== Number(id)).slice(0, 4)))
        .catch(() => {}),
    ]).finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <PublicLayout>
        <SEO title="Memuat Event..." description="" noIndex />
        <DetailPageSkeleton />
      </PublicLayout>
    )
  }

  if (notFound || !item) {
    return (
      <PublicLayout>
        <SEO title="Event Tidak Ditemukan" description="Event yang Anda cari tidak tersedia atau sudah berakhir." noIndex />
        <div className="min-h-[60vh] flex items-center justify-center px-6">
          <div className="text-center max-w-md">
            <Search size={56} className="mx-auto mb-5 text-ink-200" />
            <p className="text-ink-950 font-bold text-2xl mb-2">Event Tidak Ditemukan</p>
            <p className="text-ink-400 text-base mb-8">Event yang Anda cari tidak tersedia atau sudah berakhir.</p>
            <Link to="/" className="btn-admin btn-admin-primary">← Kembali ke Beranda</Link>
          </div>
        </div>
      </PublicLayout>
    )
  }

  const cover = getImageUrl(item.cover)

  return (
    <PublicLayout>
      <SEO
        title={item.nama}
        description={item.deskripsi ? item.deskripsi.slice(0, 160) + (item.deskripsi.length > 160 ? '...' : '') : item.nama}
        path={`/event/${item.id}`}
        image={cover}
      />

      {/* ── Banner ── */}
      <section className="relative bg-ink-950 overflow-hidden pt-28 pb-16 md:pt-36 md:pb-24">
        <OrnamenLatar salib={false} banner="kiri" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12">
          <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease }}>
            <nav className="flex items-center gap-2 text-sm font-sans mb-5">
              <Link to="/" className="text-white/50 hover:text-gold-400 transition-colors">Beranda</Link>
              <span className="text-white/30">›</span>
              <span className="text-white/50">Event</span>
              <span className="text-white/30">›</span>
              <span className="text-gold-400 font-medium truncate max-w-[200px]">{item.nama}</span>
            </nav>
            <Link to="/" className="inline-flex items-center gap-2 font-sans text-sm font-medium text-white/50 hover:text-gold-400 transition-colors">
              <ArrowLeft size={15} /> Kembali ke Beranda
            </Link>
          </motion.div>

          <div className="max-w-3xl mt-5">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease }}
              className="flex items-center gap-3 mb-4">
              <span className="h-px w-6 bg-gold-500/50" />
              <span className="font-sans text-gold-400 text-[10px] font-bold tracking-[0.38em] uppercase">Event Gereja</span>
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease }}
              className="font-display font-bold text-white leading-[1.08] tracking-[-0.01em]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)' }}>
              {item.nama}
            </motion.h1>
          </div>
        </div>
      </section>

      {/* ── Konten ── */}
      <div className="max-w-7xl mx-auto px-6 sm:px-12 -mt-6 relative z-20 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {cover && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15, ease }}
                className="relative overflow-hidden rounded-3xl border border-ivory-200 bg-ink-950 shadow-[0_4px_24px_rgba(18,18,17,0.06)]">
                {/* Poster tampil utuh (tidak terpotong) di atas latar blur */}
                <img src={cover} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-50" />
                <img src={cover} alt={item.nama} loading="eager" className="relative mx-auto max-h-[80vh] w-auto max-w-full object-contain" />
              </motion.div>
            )}

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25, ease }}
              className="bg-white border border-ivory-200 rounded-3xl p-8 md:p-10">
              {item.deskripsi ? (
                <div className="font-sans text-ink-600 text-base md:text-lg leading-[1.9] whitespace-pre-line">{item.deskripsi}</div>
              ) : (
                <p className="font-sans text-ink-400 italic">Belum ada deskripsi untuk event ini.</p>
              )}
            </motion.div>
          </div>

          {/* Event lainnya */}
          <div className="lg:col-span-1">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.35, ease }}
              className="bg-white border border-ivory-200 rounded-3xl p-7 lg:sticky lg:top-24">
              <div className="flex items-center gap-2 mb-5">
                <Sparkles size={16} className="text-gold-600" />
                <h2 className="font-display font-bold text-ink-950 text-lg">Event Lainnya</h2>
              </div>
              {lainnya.length === 0 ? (
                <p className="font-sans text-ink-400 text-sm italic">Belum ada event lain.</p>
              ) : (
                <div className="space-y-2">
                  {lainnya.map(ev => {
                    const c = getImageUrl(ev.cover)
                    return (
                      <Link key={ev.id} to={`/event/${ev.id}`} className="flex items-center gap-3 p-2 -mx-2 rounded-2xl hover:bg-ivory-100 transition-colors group">
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-ink-900 shrink-0">
                          {c ? <img src={c} alt="" className="w-full h-full object-cover" loading="lazy" />
                            : <div className="w-full h-full flex items-center justify-center"><Sparkles size={18} className="text-gold-400/70" /></div>}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display font-semibold text-ink-950 text-sm leading-snug line-clamp-2 group-hover:text-gold-700 transition-colors">{ev.nama}</h3>
                          <span className="inline-flex items-center gap-1 text-gold-600 text-[9px] font-bold uppercase tracking-[0.15em] mt-1">
                            Lihat <ChevronRight size={10} />
                          </span>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      <ExploreNav />
    </PublicLayout>
  )
}
