import { useState } from 'react'
import PublicLayout from '@/components/PublicLayout'
import { useLocalStorage } from '@/hooks/useLocalStorage'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Berita {
  id: string
  judul: string
  kategori: string
  ringkasan: string
  tanggal: string
  status: 'draft' | 'publish'
}

// ─── Constants ────────────────────────────────────────────────────────────────

const WARNA: Record<string, string> = {
  Pengumuman: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30',
  Event:      'bg-orange-500/20 text-orange-300 border border-orange-500/30',
  Sosial:     'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
  Misi:       'bg-violet-500/20 text-violet-300 border border-violet-500/30',
  Lainnya:    'bg-slate-500/20 text-slate-300 border border-slate-500/30',
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function JemaatBeritaPage() {
  const [allBerita] = useLocalStorage<Berita[]>('dscm_berita', [])
  const [search, setSearch] = useState('')

  const published = allBerita.filter(b => b.status === 'publish')
  const berita = published.filter(b =>
    b.judul.toLowerCase().includes(search.toLowerCase()) ||
    b.ringkasan.toLowerCase().includes(search.toLowerCase()) ||
    b.kategori.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
      <div className="space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white">Berita Gereja</h1>
          <p className="text-slate-400 mt-1 text-lg">
            Berita dan pengumuman terbaru •{' '}
            <span className="text-indigo-400">{published.length} berita</span>
          </p>
        </div>

        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Cari berita atau pengumuman..."
          className="w-full px-5 py-4 rounded-2xl bg-slate-800 border border-slate-700 text-white text-lg placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition"
        />

        {/* ── Empty State ──── */}
        {berita.length === 0 && (
          <div className="glass p-14 text-center">
            <p className="text-6xl mb-5">📰</p>
            <p className="text-white font-bold text-2xl">
              {published.length === 0 ? 'Belum ada berita yang diterbitkan' : 'Berita tidak ditemukan'}
            </p>
            <p className="text-slate-400 mt-3 text-lg">
              {published.length === 0
                ? 'Berita gereja akan tampil di sini setelah diterbitkan oleh pengurus.'
                : `Tidak ada hasil untuk "${search}". Coba kata kunci lain.`}
            </p>
            {search && (
              <button
                onClick={() => setSearch('')}
                className="mt-5 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-base font-semibold transition"
              >
                Hapus Pencarian
              </button>
            )}
          </div>
        )}

        {/* ── Berita Grid ──── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {berita.map(b => (
            <article key={b.id} className="glass p-7 flex flex-col hover:scale-[1.01] transition-transform duration-200">
              {/* Meta */}
              <div className="flex items-center justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${WARNA[b.kategori] ?? WARNA.Lainnya}`}>
                  {b.kategori}
                </span>
                <span className="text-slate-500 text-sm">
                  {new Date(b.tanggal).toLocaleDateString('id-ID', {
                    day: '2-digit', month: 'long', year: 'numeric',
                  })}
                </span>
              </div>

              {/* Content */}
              <h2 className="text-xl font-bold text-white leading-snug">{b.judul}</h2>
              <p className="text-slate-400 mt-3 text-base leading-relaxed flex-1">{b.ringkasan}</p>
            </article>
          ))}
        </div>
      </div>
          </div>
    </PublicLayout>
  )
}

