import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Clock, MapPin, User, ChevronRight, Search } from 'lucide-react'
import { JadwalPageSkeleton } from '@/components/PageSkeleton'
import ExploreNav from '@/components/ExploreNav'
import PublicLayout from '@/components/PublicLayout'
import api from '@/lib/api'
import { BRAND_SHORT } from '@/config/brand'
import type { JadwalIbadah } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const HARI_ORDER = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

const HARI_ICON: Record<string, string> = {
  Senin: '📅', Selasa: '📅', Rabu: '📅', Kamis: '📅',
  Jumat: '📅', Sabtu: '📅', Minggu: '⛪',
}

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

export default function JadwalPage() {
  useEffect(() => {
    document.title = `Jadwal Ibadah - ${BRAND_SHORT}`
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'Jadwal ibadah dan persekutuan Gereja DSCM Batu.')
  }, [])

  const [jadwal, setJadwal] = useState<JadwalIbadah[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get<JadwalIbadah[]>('/jadwal')
      .then(res => setJadwal(res.data))
      .catch(() => setError('Gagal memuat jadwal ibadah. Silakan muat ulang halaman.'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = jadwal.filter(j =>
    j.nama_ibadah.toLowerCase().includes(search.toLowerCase()) ||
    j.hari.toLowerCase().includes(search.toLowerCase()) ||
    j.pendeta.toLowerCase().includes(search.toLowerCase()) ||
    j.lokasi.toLowerCase().includes(search.toLowerCase())
  )

  const grouped = filtered.reduce<Record<string, JadwalIbadah[]>>((acc, j) => {
    if (!acc[j.hari]) acc[j.hari] = []
    acc[j.hari].push(j)
    return acc
  }, {})

  const sortedGroups = HARI_ORDER
    .filter(hari => grouped[hari]?.length)
    .map(hari => [hari, grouped[hari]] as const)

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
              Jadwal Ibadah &amp; Persekutuan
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
              <span className="text-gold-400 font-medium">Jadwal Ibadah</span>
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
            <em className="italic gold-shimmer not-italic">Ibadah Minggu</em>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease }}
            className="font-sans text-white/50 text-sm md:text-base max-w-lg mx-auto leading-relaxed"
          >
            Kami mengundang Anda untuk beribadah dan bersekutu bersama keluarga besar DSCM Batu.
          </motion.p>
        </div>
      </section>

      {/* ── Content ── */}
      <div className="max-w-7xl mx-auto px-6 sm:px-12 -mt-8 relative z-20 pb-16">
        <div className="space-y-6">

          {/* Search */}
          <div className="relative">
            <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-ink-300" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Cari nama ibadah, hari, pendeta, atau lokasi..."
              className="w-full pl-12 pr-5 py-4 rounded-2xl bg-white border border-ivory-200 text-ink-900 text-base placeholder-ink-300 focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 transition shadow-sm"
            />
          </div>

          {/* Loading */}
          {loading && (
            <JadwalPageSkeleton />
          )}

          {/* Error */}
          {error && !loading && (
            <div className="bg-white border border-red-200 rounded-2xl p-7">
              <div className="flex items-start gap-4">
                <span className="text-3xl flex-shrink-0">⚠️</span>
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

          {/* Empty */}
          {!loading && !error && filtered.length === 0 && (
            <div className="bg-white border border-ivory-200 rounded-2xl p-14 text-center">
              <p className="text-6xl mb-5">📅</p>
              <p className="text-ink-950 font-bold text-2xl">
                {search ? 'Jadwal tidak ditemukan' : 'Belum ada jadwal ibadah'}
              </p>
              <p className="text-ink-400 mt-3 text-base">
                {search
                  ? 'Tidak ada jadwal yang cocok dengan kata kunci Anda. Coba kata kunci lain.'
                  : 'Jadwal ibadah akan tampil di sini setelah diinput oleh pengurus gereja.'}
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

          {/* Results grouped by day */}
          {!loading && !error && sortedGroups.map(([hari, items], groupIdx) => (
            <motion.div
              key={hari}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: groupIdx * 0.08, ease }}
            >
              <div className="flex items-center gap-3 mb-5">
                <span className="text-2xl">{HARI_ICON[hari] ?? '📅'}</span>
                <h2 className="text-xl font-bold text-ink-950">{hari}</h2>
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

                        <h3 className="font-display font-bold text-ink-950 text-lg leading-snug mb-5 group-hover:text-gold-700 transition-colors">
                          {j.nama_ibadah}
                        </h3>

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
          ))}
        </div>
      </div>

      <ExploreNav />
    </PublicLayout>
  )
}
