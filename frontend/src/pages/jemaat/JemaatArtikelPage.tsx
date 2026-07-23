import { useState, useEffect } from 'react'
import PublicLayout from '@/components/PublicLayout'
import api from '@/lib/api'

// ─── Types ────────────────────────────────────────────────────────────────────

type ArtikelKategori = 'Rohani' | 'Parenting' | 'Psikologi' | 'Pendidikan' | 'Keluarga'

interface Artikel {
  id: number
  judul: string
  penulis: string
  kategori: ArtikelKategori
  thumbnail: string
  ringkasan: string
  tanggal: string
  status: 'draft' | 'publish'
}

// ─── Constants ────────────────────────────────────────────────────────────────

const KATEGORI: ArtikelKategori[] = ['Rohani', 'Parenting', 'Psikologi', 'Pendidikan', 'Keluarga']

const STYLE: Record<ArtikelKategori, { card: string; badge: string; emoji: string }> = {
  Rohani:    { card: 'from-indigo-500/10 to-violet-500/10 border-indigo-500/20',   badge: 'bg-indigo-500/20 text-indigo-300',  emoji: 'U0001F4D6' },
  Parenting: { card: 'from-pink-500/10 to-rose-500/10 border-pink-500/20',         badge: 'bg-pink-500/20 text-pink-300',      emoji: 'U0001F468\u200DU0001F469\u200DU0001F467' },
  Psikologi: { card: 'from-teal-500/10 to-cyan-500/10 border-teal-500/20',         badge: 'bg-teal-500/20 text-teal-300',      emoji: 'U0001F9E0' },
  Pendidikan:{ card: 'from-amber-500/10 to-yellow-500/10 border-amber-500/20',     badge: 'bg-amber-500/20 text-amber-300',    emoji: 'U0001F393' },
  Keluarga:  { card: 'from-emerald-500/10 to-green-500/10 border-emerald-500/20',  badge: 'bg-emerald-500/20 text-emerald-300',emoji: 'U0001F3E1' },
}

const ITEMS_PER_PAGE = 6

// ─── Component ────────────────────────────────────────────────────────────────

export default function JemaatArtikelPage() {
  useEffect(() => {
    document.title = 'Artikel & Renungan - DSCM Batu'
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'Bacaan rohani, renungan harian, artikel parenting, psikologi, pendidikan, dan keluarga dari Gereja DSCM Batu.')
  }, [])

  const [artikel, setArtikel] = useState<Artikel[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<ArtikelKategori | 'Semua'>('Semua')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    api.get<Artikel[]>('/artikel').then(res => setArtikel(res.data.filter(a => a.status === 'publish'))).catch(() => setArtikel([])).finally(() => setLoading(false))
  }, [])

  const published = artikel

  // Filter by kategori + search
  const filtered = published.filter(a => {
    const matchKat = filter === 'Semua' || a.kategori === filter
    const matchSearch =
      a.judul.toLowerCase().includes(search.toLowerCase()) ||
      a.penulis.toLowerCase().includes(search.toLowerCase()) ||
      a.ringkasan.toLowerCase().includes(search.toLowerCase())
    return matchKat && matchSearch
  })

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const paginated = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE)

  const handlePageChange = (p: number) => {
    setPage(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
      <div className="space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white">Artikel &amp; Renungan</h1>
          <p className="text-slate-400 mt-1 text-lg">
            Bacaan rohani, parenting, psikologi, pendidikan, dan keluarga &bull;{' '}
            <span className="text-indigo-400">{filtered.length} artikel</span>
          </p>
        </div>

        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1) }}
          placeholder="🔍  Cari artikel atau nama penulis..."
          className="w-full px-5 py-4 rounded-2xl bg-slate-800 border border-slate-700 text-white text-lg placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition"
        />

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {(['Semua', ...KATEGORI] as const).map(k => (
            <button
              key={k}
              onClick={() => { setFilter(k); setPage(1) }}
              className={`px-5 py-2.5 rounded-xl text-base font-semibold transition ${
                filter === k
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                  : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700 hover:border-slate-600'
              }`}
            >
              {k}
            </button>
          ))}
        </div>

        {/* ── Empty State ──── */}
        {filtered.length === 0 && (
          <div className="glass p-14 text-center">
            <p className="text-6xl mb-5">📝</p>
            <p className="text-white font-bold text-2xl">
              {published.length === 0
                ? 'Belum ada artikel yang diterbitkan'
                : 'Artikel tidak ditemukan'}
            </p>
            <p className="text-slate-400 mt-3 text-lg">
              {published.length === 0
                ? 'Artikel rohani akan tampil di sini setelah diterbitkan oleh pengurus.'
                : 'Coba ubah filter kategori atau kata kunci pencarian Anda.'}
            </p>
            {(search || filter !== 'Semua') && (
              <button
                onClick={() => { setSearch(''); setFilter('Semua'); setPage(1) }}
                className="mt-5 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-base font-semibold transition"
              >
                Reset Filter
              </button>
            )}
          </div>
        )}

        {/* ── Artikel Grid ──── */}
        {filtered.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {paginated.map(a => {
                const s = STYLE[a.kategori]
                return (
                  <article
                    key={a.id}
                    className={`glass overflow-hidden bg-gradient-to-br ${s.card} flex flex-col hover:scale-[1.01] transition-transform duration-200`}
                  >
                    {a.thumbnail ? (
                      <div className="w-full h-44 overflow-hidden">
                        <img
                          src={a.thumbnail}
                          alt={a.judul}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="text-5xl pt-7 px-7 mb-4">{s.emoji}</div>
                    )}
                    <div className="p-7 pt-5">
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${s.badge}`}>
                        {a.kategori}
                      </span>
                      <span className="text-slate-500 text-sm">
                        {new Date(a.tanggal).toLocaleDateString('id-ID', {
                          day: '2-digit', month: 'short', year: 'numeric',
                        })}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-white leading-snug flex-1">{a.judul}</h2>
                    <p className="text-slate-400 mt-3 text-base leading-relaxed">{a.ringkasan}</p>
                    {a.penulis && (
                      <p className="text-indigo-400 text-sm font-medium mt-4">&mdash; {a.penulis}</p>
                    )}
                    </div>
                  </article>
                )
              })}
            </div>

            {/* ── Pagination ──── */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <button
                  onClick={() => handlePageChange(safePage - 1)}
                  disabled={safePage <= 1}
                  className="px-5 py-3 rounded-xl bg-slate-800 text-white font-semibold border border-slate-700 hover:border-indigo-500/50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  &larr; Sebelumnya
                </button>
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      onClick={() => handlePageChange(p)}
                      className={`w-11 h-11 rounded-xl font-semibold text-sm transition ${
                        p === safePage
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                          : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => handlePageChange(safePage + 1)}
                  disabled={safePage >= totalPages}
                  className="px-5 py-3 rounded-xl bg-slate-800 text-white font-semibold border border-slate-700 hover:border-indigo-500/50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Selanjutnya &rarr;
                </button>
              </div>
            )}
          </>
        )}
      </div>
          </div>
    </PublicLayout>
  )
}
