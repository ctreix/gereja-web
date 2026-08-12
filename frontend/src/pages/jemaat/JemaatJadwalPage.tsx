import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Clock, MapPin, User, ChevronRight, Search, ListFilter, ChevronDown, CalendarDays, Church, HeartHandshake, AlertTriangle } from 'lucide-react'
import { JadwalPageSkeleton } from '@/components/PageSkeleton'
import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus'
import ExploreNav from '@/components/ExploreNav'
import PublicLayout from '@/components/PublicLayout'
import api from '@/lib/api'
import { BRAND_SHORT } from '@/config/brand'
import { HARI_ORDER, sortJadwalByHariJam } from '@/lib/utils'
import type { JadwalIbadah, JadwalKomisi } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const HARI_ICON: Record<string, ReactNode> = {
  Senin: <CalendarDays size={22} className="text-gold-600" />, Selasa: <CalendarDays size={22} className="text-gold-600" />,
  Rabu: <CalendarDays size={22} className="text-gold-600" />, Kamis: <CalendarDays size={22} className="text-gold-600" />,
  Jumat: <CalendarDays size={22} className="text-gold-600" />, Sabtu: <CalendarDays size={22} className="text-gold-600" />,
  Minggu: <Church size={22} className="text-gold-600" />,
}

/** Filter kategori jadwal — semua / hanya ibadah / hanya komisi. */
type KategoriFilter = 'semua' | 'ibadah' | 'komisi'

const TAG_COLORS: Record<string, string> = {
  'Ibadah Raya': 'bg-gold-50 text-gold-700',
  'Anak': 'bg-ivory-200 text-ink-600',
  'Doa': 'bg-gold-50/60 text-gold-800',
  'Pemuda': 'bg-ivory-300 text-ink-700',
  'Wanita': 'bg-gold-50/80 text-gold-700',
}

function getTag(name: string): string {
  const lower = name.toLowerCase()
  if (lower.includes('raya')) return 'Ibadah Raya'
  if (lower.includes('anak') || lower.includes('kids')) return 'Anak'
  if (lower.includes('doa')) return 'Doa'
  if (lower.includes('youth') || lower.includes('pemuda')) return 'Pemuda'
  if (lower.includes('wanita')) return 'Wanita'
  return 'Ibadah Raya'
}

/**
 * Kelompokkan jadwal per hari sesuai HARI_ORDER (Senin → Minggu).
 * Urutan di dalam kelompok sudah dijamin oleh sortJadwalByHariJam
 * (diterapkan sebelum grouping) — tercepat → terakhir.
 */
function groupByDay<T extends { hari: string }>(items: T[]): [string, T[]][] {
  const grouped = items.reduce<Record<string, T[]>>((acc, j) => {
    if (!acc[j.hari]) acc[j.hari] = []
    acc[j.hari].push(j)
    return acc
  }, {})
  return HARI_ORDER
    .filter(hari => grouped[hari]?.length)
    .map(hari => [hari, grouped[hari]] as const)
}

export default function JadwalPage() {
  useEffect(() => {
    document.title = `Jadwal Ibadah & Komisi - ${BRAND_SHORT}`
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'Jadwal ibadah dan kegiatan komisi Gereja DSCM Batu.')
  }, [])

  const [jadwal, setJadwal] = useState<JadwalIbadah[]>([])
  const [jadwalKomisi, setJadwalKomisi] = useState<JadwalKomisi[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  // Filter kategori — 'semua' | 'ibadah' | 'komisi'
  const [kategori, setKategori] = useState<KategoriFilter>('semua')

  // loadingRef: cegah request bertumpuk (initial load + refetch background).
  const loadingRef = useRef(false)

  const loadData = useCallback(async (background = false) => {
    if (loadingRef.current) return
    loadingRef.current = true
    if (!background) setLoading(true)
    try {
      const [resIbadah, resKomisi] = await Promise.all([
        api.get<JadwalIbadah[]>('/jadwal'),
        api.get<JadwalKomisi[]>('/jadwal-komisi'),
      ])
      setJadwal(resIbadah.data)
      setJadwalKomisi(resKomisi.data)
      // Bersihkan error lama saat berhasil (termasuk refetch background).
      setError('')
    } catch {
      // Refetch background gagal → pertahankan data lama yang sedang tampil.
      if (!background) setError('Gagal memuat jadwal gereja. Silakan muat ulang halaman.')
    } finally {
      loadingRef.current = false
      if (!background) setLoading(false)
    }
  }, [])

  useEffect(() => { void loadData() }, [loadData])

  // Refetch diam-diam saat tab kembali aktif → perubahan panel admin langsung tampil.
  const refreshSilently = useCallback(() => { void loadData(true) }, [loadData])
  useRefetchOnFocus(refreshSilently)

  // Sortir (hari → jam) diterapkan SEKALI di sini; groupByDay mempertahankan urutan per kelompok
  const ibadahFiltered = sortJadwalByHariJam(jadwal.filter(j =>
    j.nama_ibadah.toLowerCase().includes(search.toLowerCase()) ||
    j.hari.toLowerCase().includes(search.toLowerCase()) ||
    j.pendeta.toLowerCase().includes(search.toLowerCase()) ||
    j.lokasi.toLowerCase().includes(search.toLowerCase())
  ))

  const komisiFiltered = sortJadwalByHariJam(jadwalKomisi.filter(k =>
    k.nama_kegiatan.toLowerCase().includes(search.toLowerCase()) ||
    k.hari.toLowerCase().includes(search.toLowerCase()) ||
    k.lokasi.toLowerCase().includes(search.toLowerCase()) ||
    (k.komisi?.nama || '').toLowerCase().includes(search.toLowerCase())
  ))

  const showIbadah = kategori === 'semua' || kategori === 'ibadah'
  const showKomisi = kategori === 'semua' || kategori === 'komisi'
  const emptyTitle = search
    ? 'Jadwal tidak ditemukan'
    : kategori === 'komisi' ? 'Belum ada jadwal komisi'
    : kategori === 'ibadah' ? 'Belum ada jadwal ibadah'
    : 'Belum ada jadwal gereja'
  const ibadahGroups = groupByDay(ibadahFiltered)
  const komisiGroups = groupByDay(komisiFiltered)
  const totalResults = (showIbadah ? ibadahFiltered.length : 0) + (showKomisi ? komisiFiltered.length : 0)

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

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="flex items-center justify-center gap-4 mb-6"
          >
            <span className="h-px w-8 bg-gold-500/50" />
            <span className="font-sans text-gold-400 text-[10px] font-bold tracking-[0.38em] uppercase">
              Jadwal Ibadah &amp; Komisi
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
              <span className="text-gold-400 font-medium">Jadwal Gereja</span>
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
            Jadwal{' '}
            <em className="italic gold-shimmer not-italic">Ibadah &amp; Komisi</em>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease }}
            className="font-sans text-white/50 text-sm md:text-base max-w-lg mx-auto leading-relaxed"
          >
            Temukan seluruh jadwal ibadah dan kegiatan komisi Gereja DSCM Batu dalam satu halaman.
          </motion.p>
        </div>
      </section>

      {/* ── Content ── */}
      <div className="max-w-7xl mx-auto px-6 sm:px-12 -mt-8 relative z-20 pb-16">
        <div className="space-y-6">

          {/* Toolbar pencarian + filter kategori */}
          <div className="bg-white rounded-2xl border border-ivory-200 p-4 shadow-[0_1px_2px_rgba(18,18,17,0.03),0_4px_12px_rgba(18,18,17,0.04)]">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300 pointer-events-none" aria-hidden />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Cari nama ibadah, komisi, hari, atau lokasi..."
                  aria-label="Cari jadwal gereja"
                  className="w-full pl-11 pr-5 py-3 rounded-xl bg-ivory-50 border border-ivory-200 text-ink-900 text-sm placeholder-ink-300 focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 transition"
                />
              </div>
              <div className="relative shrink-0">
                <ListFilter size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300 pointer-events-none" aria-hidden />
                <select
                  value={kategori}
                  onChange={e => setKategori(e.target.value as KategoriFilter)}
                  aria-label="Filter kategori jadwal"
                  className="w-full sm:w-44 pl-10 pr-9 py-3 rounded-xl bg-ivory-50 border border-ivory-200 text-ink-900 text-sm font-medium focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 transition appearance-none cursor-pointer"
                >
                  <option value="semua">Semua Jadwal</option>
                  <option value="ibadah">Jadwal Ibadah</option>
                  <option value="komisi">Jadwal Komisi</option>
                </select>
                <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-300 pointer-events-none" aria-hidden />
              </div>
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <JadwalPageSkeleton />
          )}

          {/* Error */}
          {error && !loading && (
            <div className="bg-white border border-red-200 rounded-2xl p-7">
              <div className="flex items-start gap-4">
                <AlertTriangle size={32} className="text-red-500 shrink-0" />
                <div>
                  <p className="text-red-700 font-bold text-lg">Gagal Memuat Jadwal</p>
                  <p className="text-red-500 mt-1 text-sm">{error}</p>
                  <button
                    onClick={() => window.location.reload()}
                    className="mt-4 px-5 py-2.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 rounded-xl text-sm font-semibold transition"
                  >
                    Coba Lagi
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Empty (kedua section kosong) */}
          {!loading && !error && totalResults === 0 && (
            <div className="bg-white border border-ivory-200 rounded-2xl p-14 text-center">
              <CalendarDays size={56} className="mx-auto mb-5 text-ink-200" />
              <p className="text-ink-950 font-bold text-2xl">
                {emptyTitle}
              </p>
              <p className="text-ink-400 mt-3 text-base">
                {search
                  ? 'Tidak ada jadwal yang cocok dengan kata kunci Anda. Coba kata kunci lain.'
                  : 'Jadwal ibadah dan kegiatan komisi akan tampil di sini setelah diinput oleh pengurus gereja.'}
              </p>
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="mt-5 px-6 py-3 bg-gold-600 hover:bg-gold-500 text-white rounded-xl text-base font-semibold transition"
                >
                  Hapus Pencarian
                </button>
              )}
            </div>
          )}

          {/* Hasil — dua section terpisah */}
          {!loading && !error && totalResults > 0 && (
            <div className="space-y-14">
              {/* ── Section: Jadwal Ibadah ── */}
              {showIbadah && (
              <section aria-label="Jadwal Ibadah">
                <div className="flex items-center gap-3 mb-6">
                  <Church size={24} className="text-gold-600" />
                  <h2 className="font-display font-bold text-ink-950 text-2xl">Jadwal Ibadah</h2>
                  <span className="px-3 py-1 rounded-full bg-ivory-200 text-ink-500 text-sm font-medium">
                    {ibadahFiltered.length} jadwal
                  </span>
                </div>

                {ibadahGroups.length === 0 ? (
                  <div className="bg-white border border-ivory-200 rounded-2xl p-8 text-center">
                    <p className="text-ink-500">
                      {search ? 'Tidak ada jadwal ibadah yang cocok dengan pencarian.' : 'Belum ada jadwal ibadah.'}
                    </p>
                  </div>
                ) : (
                  ibadahGroups.map(([hari, items], groupIdx) => (
                    <motion.div
                      key={hari}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: groupIdx * 0.08, ease }}
                    >
                      <div className="flex items-center gap-3 mb-5">
                        <span className="flex items-center">{HARI_ICON[hari] ?? <CalendarDays size={22} className="text-gold-600" />}</span>
                        <h3 className="text-xl font-bold text-ink-950">{hari}</h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-ivory-200 text-ink-500 text-sm font-medium">
                          {items.length} jadwal
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
                        {items.map((j, i) => {
                          const tag = getTag(j.nama_ibadah)
                          const tagColor = TAG_COLORS[tag] || 'bg-gold-50 text-gold-700'
                          return (
                            <Link key={j.id} to={`/jadwal/${j.id}`} className="block">
                              <motion.div
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: i * 0.04, ease }}
                                className="bg-white border border-ivory-200 rounded-2xl p-6 hover:shadow-[0_4px_24px_rgba(18,18,17,0.06)] hover:-translate-y-0.5 transition-all duration-300 group"
                              >
                                {/* Tag badge */}
                                <div className="flex items-center gap-2 mb-4">
                                  <span className={`font-sans text-[9.5px] font-bold tracking-[0.2em] uppercase px-2.5 py-1 rounded-full ${tagColor}`}>
                                    {tag}
                                  </span>
                                </div>

                                <h4 className="font-display font-bold text-ink-950 text-lg leading-snug mb-5 group-hover:text-gold-700 transition-colors">
                                  {j.nama_ibadah}
                                </h4>

                                <div className="space-y-3 text-sm">
                                  <div className="flex items-center gap-3 text-ink-500">
                                    <Clock size={15} className="text-gold-600 shrink-0" />
                                    <span className="font-semibold text-ink-900">{j.jam_mulai.slice(0, 5)} WIB</span>
                                    <span className="text-ink-400">— {j.hari}</span>
                                  </div>
                                  <div className="flex items-center gap-3 text-ink-500">
                                    <MapPin size={15} className="text-gold-600 shrink-0" />
                                    <span className="text-ink-900">{j.lokasi}</span>
                                  </div>
                                  {j.pendeta && (
                                    <div className="flex items-center gap-3 text-ink-500">
                                      <User size={15} className="text-gold-600 shrink-0" />
                                      <span className="text-ink-900">{j.pendeta}</span>
                                    </div>
                                  )}
                                </div>

                                <div className="flex items-center gap-1 text-gold-600 text-[10px] font-bold uppercase tracking-[0.15em] mt-5 pt-4 border-t border-ivory-100 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                  Detail <ChevronRight size={11} />
                                </div>
                              </motion.div>
                            </Link>
                          )
                        })}
                      </div>
                    </motion.div>
                  ))
                )}
              </section>
              )}

              {/* ── Section: Jadwal Komisi ── */}
              {showKomisi && (
              <section aria-label="Jadwal Komisi" className={showIbadah ? 'pt-8 border-t border-ivory-200' : ''}>
                <div className="flex items-center gap-3 mb-6">
                  <HeartHandshake size={24} className="text-gold-600" />
                  <h2 className="font-display font-bold text-ink-950 text-2xl">Jadwal Komisi</h2>
                  <span className="px-3 py-1 rounded-full bg-ivory-200 text-ink-500 text-sm font-medium">
                    {komisiFiltered.length} jadwal
                  </span>
                </div>

                {komisiGroups.length === 0 ? (
                  <div className="bg-white border border-ivory-200 rounded-2xl p-8 text-center">
                    <p className="text-ink-500">
                      {search
                        ? 'Tidak ada jadwal komisi yang cocok dengan pencarian.'
                        : 'Belum ada jadwal komisi. Kunjungi halaman komisi untuk mengenal setiap komisi.'}
                    </p>
                    {!search && (
                      <Link to="/komisi" className="inline-flex items-center gap-1.5 mt-4 text-gold-600 hover:text-gold-700 text-sm font-semibold transition">
                        Lihat Semua Komisi <ChevronRight size={14} />
                      </Link>
                    )}
                  </div>
                ) : (
                  komisiGroups.map(([hari, items], groupIdx) => (
                    <motion.div
                      key={hari}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: groupIdx * 0.08, ease }}
                    >
                      <div className="flex items-center gap-3 mb-5">
                        <span className="flex items-center">{HARI_ICON[hari] ?? <CalendarDays size={22} className="text-gold-600" />}</span>
                        <h3 className="text-xl font-bold text-ink-950">{hari}</h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-ivory-200 text-ink-500 text-sm font-medium">
                          {items.length} jadwal
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
                        {items.map((k, i) => (
                          <Link key={k.id} to={`/komisi/${k.komisi_id}`} className="block">
                            <motion.div
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.5, delay: i * 0.04, ease }}
                              className="bg-white border border-ivory-200 rounded-2xl p-6 hover:shadow-[0_4px_24px_rgba(18,18,17,0.06)] hover:-translate-y-0.5 transition-all duration-300 group"
                            >
                              {/* Badge komisi */}
                              <div className="flex items-center gap-2 mb-4">
                                <span className="inline-flex items-center font-sans text-[9.5px] font-bold tracking-[0.2em] uppercase px-2.5 py-1 rounded-full bg-ink-100 text-ink-700">
                                  {k.komisi?.nama ?? 'Komisi'}
                                </span>
                              </div>

                              <h4 className="font-display font-bold text-ink-950 text-lg leading-snug mb-5 group-hover:text-gold-700 transition-colors">
                                {k.nama_kegiatan}
                              </h4>

                              <div className="space-y-3 text-sm">
                                <div className="flex items-center gap-3 text-ink-500">
                                  <Clock size={15} className="text-gold-600 shrink-0" />
                                  <span className="font-semibold text-ink-900">{k.jam_mulai.slice(0, 5)} WIB</span>
                                  <span className="text-ink-400">— {k.hari}</span>
                                </div>
                                <div className="flex items-center gap-3 text-ink-500">
                                  <MapPin size={15} className="text-gold-600 shrink-0" />
                                  <span className="text-ink-900">{k.lokasi}</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 text-gold-600 text-[10px] font-bold uppercase tracking-[0.15em] mt-5 pt-4 border-t border-ivory-100 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                Lihat Komisi <ChevronRight size={11} />
                              </div>
                            </motion.div>
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  ))
                )}
              </section>
              )}
            </div>
          )}
        </div>
      </div>

      <ExploreNav />
    </PublicLayout>
  )
}
