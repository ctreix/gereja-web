import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { Search, Calendar, ChevronRight, ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { GridPageSkeleton } from '@/components/PageSkeleton'
import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus'
import ExploreNav from '@/components/ExploreNav'
import PublicLayout from '@/components/PublicLayout'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'
import { BRAND_SHORT } from '@/config/brand'
import type { Berita } from '@/types'
import OrnamenLatar from '@/components/OrnamenLatar'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const WARNA: Record<string, string> = {
  Pengumuman: 'bg-gold-50 text-gold-700 border border-gold-200',
  Event: 'bg-ivory-200 text-ink-600 border border-ivory-300',
  Sosial: 'bg-ivory-300 text-ink-700 border border-ivory-400',
  Misi: 'bg-gold-50/60 text-gold-800 border border-gold-200',
  Lainnya: 'bg-ivory-100 text-ink-500 border border-ivory-200',
}

const ITEMS_PER_PAGE = 6

/**
 * Revisi klien (2026-10-28): berita dibagi 2 JENIS —
 * - Event  : acara khusus (KKR, Natal, …) → kategori persis "Event"
 * - Konten : kategori lain mana pun (tipe konten bebas ditambah admin)
 * Menu "Event" di navbar membuka /berita?jenis=event.
 */
type Jenis = 'semua' | 'event' | 'konten'
const isEvent = (b: Berita) => b.kategori.trim().toLowerCase() === 'event'
const JENIS_TOMBOL: ReadonlyArray<[Jenis, string]> = [
  ['semua', '📋 Semua'],
  ['event', '✨ Event'],
  ['konten', '📝 Konten'],
]

export default function BeritaPage() {
  const [berita, setBerita] = useState<Berita[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const jenisParam = searchParams.get('jenis')
  const jenis: Jenis = jenisParam === 'event' || jenisParam === 'konten' ? jenisParam : 'semua'
  const [tipeKonten, setTipeKonten] = useState('Semua Konten')
  const pilihJenis = (j: Jenis) => {
    setSearchParams(j === 'semua' ? {} : { jenis: j }, { replace: true })
    setTipeKonten('Semua Konten'); setPage(1)
  }
  const [page, setPage] = useState(1)

  useEffect(() => {
    document.title = `Berita Gereja - ${BRAND_SHORT}`
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'Berita dan pengumuman terbaru Gereja DSCM Batu.')
  }, [])

  // loadingRef: cegah request bertumpuk (initial load + refetch background).
  const loadingRef = useRef(false)

  const loadData = useCallback(async (background = false) => {
    if (loadingRef.current) return
    loadingRef.current = true
    if (!background) setLoading(true)
    try {
      const res = await api.get<Berita[]>('/berita')
      setBerita(res.data)
    } catch {
      // Refetch background gagal → pertahankan data lama yang sedang tampil.
      if (!background) setBerita([])
    } finally {
      loadingRef.current = false
      if (!background) setLoading(false)
    }
  }, [])

  useEffect(() => { void loadData() }, [loadData])

  // Refetch diam-diam saat tab kembali aktif → perubahan panel admin langsung tampil.
  const refreshSilently = useCallback(() => { void loadData(true) }, [loadData])
  useRefetchOnFocus(refreshSilently)

  const tipeKontenList = useMemo(() => {
    const cats = new Set(berita.filter(b => !isEvent(b)).map(b => b.kategori))
    return ['Semua Konten', ...Array.from(cats).sort((a, b) => a.localeCompare(b, 'id'))]
  }, [berita])
  const adaFilter = jenis !== 'semua'

  const filtered = berita.filter(b => {
    const ms = b.judul.toLowerCase().includes(search.toLowerCase()) ||
      b.isi_berita.toLowerCase().includes(search.toLowerCase()) ||
      b.kategori.toLowerCase().includes(search.toLowerCase())
    const mk = jenis === 'semua'
      || (jenis === 'event' && isEvent(b))
      || (jenis === 'konten' && !isEvent(b) && (tipeKonten === 'Semua Konten' || b.kategori === tipeKonten))
    return ms && mk
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const paginated = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE)
  const handlePageChange = (p: number) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  // Kartu utama hanya tanpa filter/pencarian; bila tidak tampil, item pertama
  // TETAP masuk grid (dulu ikut hilang saat filter dipilih).
  const tampilFeatured = safePage === 1 && !search && !adaFilter
  const featured = tampilFeatured ? paginated[0] : undefined
  const gridItems = tampilFeatured ? paginated.slice(1) : paginated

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

        {/* Revisi klien (2026-10-26): gradasi & ornamen di pojok agar banner tidak polos hitam */}
        <OrnamenLatar salib={false} banner="tengah" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12 text-center">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}
            className="flex items-center justify-center gap-4 mb-6"
          >
            <span className="h-px w-8 bg-gold-500/50" />
            <span className="font-sans text-gold-400 text-[10px] font-bold tracking-[0.38em] uppercase">
              Berita &amp; Pengumuman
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
              <span className="text-gold-400 font-medium">Berita</span>
            </nav>
            <Link to="/" className="inline-flex items-center gap-2 font-sans text-sm font-medium text-white/50 hover:text-gold-400 transition-colors">
              <ArrowLeft size={15} /> Kembali ke Beranda
            </Link>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.15, ease }}
            className="font-display font-bold text-white leading-[1.08] tracking-[-0.01em] mb-5"
            style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}
          >
            Berita <em className="italic gold-shimmer not-italic">Terbaru</em>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3, ease }}
            className="font-sans text-white/50 text-sm md:text-base max-w-lg mx-auto leading-relaxed"
          >
            Informasi terkini seputar kegiatan, pengumuman, dan berita dari Gereja DSCM Batu.
          </motion.p>
        </div>
      </section>

      {/* ── Content ── */}
      <div className="max-w-7xl mx-auto px-6 sm:px-12 -mt-8 relative z-20 pb-16">
        {loading ? (
          <GridPageSkeleton count={6} />
        ) : (
          <div className="space-y-6">
            {/* Toolbar: pencarian + kategori dalam satu card */}
            <div className="bg-white rounded-2xl border border-ivory-200 p-4 shadow-[0_1px_2px_rgba(18,18,17,0.03),0_4px_12px_rgba(18,18,17,0.04)]">
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300 pointer-events-none" aria-hidden />
                <input
                  type="text"
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1) }}
                  placeholder="Cari berita atau pengumuman..."
                  aria-label="Cari berita"
                  className="w-full pl-11 pr-5 py-3 rounded-xl bg-ivory-50 border border-ivory-200 text-ink-900 text-sm placeholder-ink-300 focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 transition"
                />
              </div>

              {/* Filter 2 tingkat: jenis (Semua/Event/Konten) \u2192 tipe konten */}
              <div className="flex flex-wrap gap-2 mt-3">
                {JENIS_TOMBOL.map(([j, label]) => (
                  <button key={j} onClick={() => pilihJenis(j)} aria-pressed={jenis === j}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                      jenis === j
                        ? 'bg-gold-600 text-white shadow-lg shadow-gold-600/20'
                        : 'bg-white text-ink-400 hover:text-ink-950 border border-ivory-200 hover:border-gold-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {jenis === 'konten' && tipeKontenList.length > 1 && (
                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-ivory-200">
                  {tipeKontenList.map(k => (
                    <button key={k} onClick={() => { setTipeKonten(k); setPage(1) }} aria-pressed={tipeKonten === k}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                        tipeKonten === k
                          ? 'bg-ink-950 text-white'
                          : 'bg-ivory-50 text-ink-500 hover:text-ink-950 border border-ivory-200 hover:border-gold-400'
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Empty */}
            {filtered.length === 0 ? (
              <div className="bg-white border border-ivory-200 rounded-2xl p-14 text-center">
                <p className="text-6xl mb-5">{'\uD83D\uDCF0'}</p>
                <p className="text-ink-950 font-bold text-2xl">
                  {berita.length === 0 ? 'Belum ada berita yang diterbitkan' : 'Berita tidak ditemukan'}
                </p>
                <p className="text-ink-400 mt-3 text-base">
                  {berita.length === 0
                    ? 'Berita gereja akan tampil di sini setelah diterbitkan oleh pengurus.'
                    : jenis === 'event' && !search ? 'Belum ada event khusus yang diterbitkan.'
                    : jenis === 'konten' && !search ? 'Belum ada konten untuk tipe ini.'
                    : 'Tidak ada hasil untuk kata kunci atau kategori yang dipilih.'}
                </p>
                {(search || adaFilter) && (
                  <button onClick={() => { setSearch(''); pilihJenis('semua') }}
                    className="mt-5 px-6 py-3 bg-gold-600 hover:bg-gold-500 text-white rounded-xl text-base font-semibold transition"
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Featured News — teks DI LUAR gambar (sama seperti welcome/News.tsx):
                    thumbnail umumnya poster bertulisan, overlay teks menutupinya di HP.
                    lg+: gambar & teks berdampingan agar kartu tidak terlalu tinggi. */}
                {featured && (
                  <Link to={`/berita/${featured.id}`} className="block">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.7, ease }}
                      className="relative bg-ink-950 rounded-3xl overflow-hidden group cursor-pointer flex flex-col lg:flex-row"
                    >
                      {/* Gambar — rasio 3:2 = spesifikasi upload (imageSpecs.berita), tampil utuh */}
                      <div className="relative shrink-0 aspect-[3/2] lg:w-1/2 lg:self-center overflow-hidden">
                        {getImageUrl(featured.thumbnail) ? (
                          <img
                            src={getImageUrl(featured.thumbnail)!}
                            alt={featured.judul}
                            className="absolute inset-0 w-full h-full object-cover ministry-img"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                          />
                        ) : (
                          <div className="absolute inset-0 bg-gradient-to-br from-ink-900 to-ink-950" />
                        )}
                        <div className="absolute top-4 left-4">
                          <span className={`font-sans text-[9.5px] font-bold tracking-[0.2em] uppercase px-3 py-1.5 rounded-full shadow-sm ${WARNA[featured.kategori] || WARNA.Lainnya}`}>
                            {featured.kategori}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col flex-1 min-w-0 p-6 sm:p-8">
                        <div className="flex items-center gap-2 text-white/55 text-xs font-sans mb-3">
                          <Calendar size={12} />
                          {new Date(featured.tanggal).toLocaleDateString('id-ID', {
                            day: 'numeric', month: 'long', year: 'numeric',
                          })}
                        </div>
                        <h3 className="font-display text-white font-bold text-[1.5rem] sm:text-[1.8rem] leading-[1.15] mb-3 line-clamp-3 group-hover:text-gold-300 transition-colors">
                          {featured.judul}
                        </h3>
                        {featured.isi_berita && (
                          <p className="font-sans text-white/60 text-sm leading-relaxed line-clamp-4">{featured.isi_berita}</p>
                        )}
                        <div className="flex items-center gap-1.5 text-gold-400 text-[11px] font-bold uppercase tracking-[0.15em] font-sans mt-auto pt-5 group-hover:text-gold-300 transition-colors">
                          Baca Selengkapnya <ChevronRight size={12} />
                        </div>
                      </div>

                      <div className="absolute inset-0 border-2 border-transparent group-hover:border-gold-500/20 rounded-3xl transition-colors duration-500 pointer-events-none" />
                    </motion.div>
                  </Link>
                )}

                {/* Grid items */}
                {gridItems.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {gridItems.map((b, i) => (
                      <motion.div
                        key={b.id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: i * 0.05, ease }}
                      >
                        <Link to={`/berita/${b.id}`} className="block h-full">
                          <article className="bg-white border border-ivory-200 rounded-2xl p-7 h-full hover:shadow-[0_4px_24px_rgba(18,18,17,0.06)] hover:-translate-y-0.5 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${WARNA[b.kategori] ?? WARNA.Lainnya}`}>{b.kategori}</span>
                              <span className="text-ink-400 text-sm">
                                {new Date(b.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                              </span>
                            </div>
                            <h2 className="text-xl font-bold text-ink-950 leading-snug mb-3 group-hover:text-gold-700 transition-colors">{b.judul}</h2>
                            <p className="text-ink-500 text-sm leading-relaxed line-clamp-3">{b.isi_berita}</p>
                            <div className="flex items-center gap-1 text-gold-600 text-[10px] font-bold uppercase tracking-[0.15em] mt-5 pt-4 border-t border-ivory-100 opacity-0 group-hover:opacity-100 transition-all duration-300">
                              Baca <ChevronRight size={11} />
                            </div>
                          </article>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <button onClick={() => handlePageChange(safePage - 1)} disabled={safePage <= 1}
                      className="px-5 py-3 rounded-xl bg-white text-ink-700 font-semibold border border-ivory-200 hover:border-gold-400 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1.5"
                    >
                      <ArrowLeft size={15} /> Sebelumnya
                    </button>
                    <div className="flex items-center gap-1.5">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                        <button key={p} onClick={() => handlePageChange(p)}
                          className={`w-11 h-11 rounded-xl font-semibold text-sm transition ${
                            p === safePage
                              ? 'bg-gold-600 text-white shadow-lg shadow-gold-600/20'
                              : 'bg-white text-ink-400 hover:text-ink-950 border border-ivory-200'
                          }`}
                        >{p}</button>
                      ))}
                    </div>
                    <button onClick={() => handlePageChange(safePage + 1)} disabled={safePage >= totalPages}
                      className="px-5 py-3 rounded-xl bg-white text-ink-700 font-semibold border border-ivory-200 hover:border-gold-400 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1.5"
                    >
                      Selanjutnya <ArrowRight size={15} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <ExploreNav />
    </PublicLayout>
  )
}
