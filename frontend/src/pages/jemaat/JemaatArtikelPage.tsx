import { useState } from 'react'
import PublicLayout from '@/components/PublicLayout'
import { useLocalStorage } from '@/hooks/useLocalStorage'

// ─── Types ────────────────────────────────────────────────────────────────────

type ArtikelKategori = 'Rohani' | 'Parenting' | 'Psikologi' | 'Pendidikan' | 'Keluarga'

interface Artikel {
  id: string
  judul: string
  penulis: string
  kategori: ArtikelKategori
  ringkasan: string
  tanggal: string
  status: 'draft' | 'publish'
}

// ─── Constants ────────────────────────────────────────────────────────────────

const KATEGORI: ArtikelKategori[] = ['Rohani', 'Parenting', 'Psikologi', 'Pendidikan', 'Keluarga']

const STYLE: Record<ArtikelKategori, { card: string; badge: string; emoji: string }> = {
  Rohani:    { card: 'from-indigo-500/10 to-violet-500/10 border-indigo-500/20',   badge: 'bg-indigo-500/20 text-indigo-300',  emoji: '📖' },
  Parenting: { card: 'from-pink-500/10 to-rose-500/10 border-pink-500/20',         badge: 'bg-pink-500/20 text-pink-300',      emoji: '👨‍👩‍👧' },
  Psikologi: { card: 'from-teal-500/10 to-cyan-500/10 border-teal-500/20',         badge: 'bg-teal-500/20 text-teal-300',      emoji: '🧠' },
  Pendidikan:{ card: 'from-amber-500/10 to-yellow-500/10 border-amber-500/20',     badge: 'bg-amber-500/20 text-amber-300',    emoji: '🎓' },
  Keluarga:  { card: 'from-emerald-500/10 to-green-500/10 border-emerald-500/20',  badge: 'bg-emerald-500/20 text-emerald-300',emoji: '🏡' },
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function JemaatArtikelPage() {
  const [allArtikel] = useLocalStorage<Artikel[]>('dscm_artikel', [])
  const [filter, setFilter] = useState<ArtikelKategori | 'Semua'>('Semua')
  const [search, setSearch] = useState('')

  const published = allArtikel.filter(a => a.status === 'publish')
  const artikel = published.filter(a => {
    const matchKat = filter === 'Semua' || a.kategori === filter
    const matchSearch =
      a.judul.toLowerCase().includes(search.toLowerCase()) ||
      a.penulis.toLowerCase().includes(search.toLowerCase()) ||
      a.ringkasan.toLowerCase().includes(search.toLowerCase())
    return matchKat && matchSearch
  })

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
      <div className="space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white">Artikel & Renungan</h1>
          <p className="text-slate-400 mt-1 text-lg">
            Bacaan rohani, parenting, psikologi, pendidikan, dan keluarga •{' '}
            <span className="text-indigo-400">{published.length} artikel</span>
          </p>
        </div>

        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Cari artikel atau nama penulis..."
          className="w-full px-5 py-4 rounded-2xl bg-slate-800 border border-slate-700 text-white text-lg placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition"
        />

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {(['Semua', ...KATEGORI] as const).map(k => (
            <button
              key={k}
              onClick={() => setFilter(k)}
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
        {artikel.length === 0 && (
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
                onClick={() => { setSearch(''); setFilter('Semua') }}
                className="mt-5 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-base font-semibold transition"
              >
                Reset Filter
              </button>
            )}
          </div>
        )}

        {/* ── Artikel Grid ──── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {artikel.map(a => {
            const s = STYLE[a.kategori]
            return (
              <article
                key={a.id}
                className={`glass p-7 bg-gradient-to-br ${s.card} flex flex-col hover:scale-[1.01] transition-transform duration-200`}
              >
                <div className="text-5xl mb-4">{s.emoji}</div>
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
                  <p className="text-indigo-400 text-sm font-medium mt-4">— {a.penulis}</p>
                )}
              </article>
            )
          })}
        </div>
      </div>
          </div>
    </PublicLayout>
  )
}

