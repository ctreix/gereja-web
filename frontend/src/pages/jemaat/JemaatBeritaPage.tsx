import { useState, useEffect, useMemo } from 'react'
import PublicLayout from '@/components/PublicLayout'
import api from '@/lib/api'

interface Berita { id: number; judul: string; kategori: string; ringkasan: string; tanggal: string; status: string }
const WARNA: Record<string, string> = { Pengumuman: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30', Event: 'bg-orange-500/20 text-orange-300 border border-orange-500/30', Sosial: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30', Misi: 'bg-violet-500/20 text-violet-300 border border-violet-500/30', Lainnya: 'bg-slate-500/20 text-slate-300 border border-slate-500/30' }
const ITEMS_PER_PAGE = 6

export default function JemaatBeritaPage() {
  const [berita, setBerita] = useState<Berita[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterKategori, setFilterKategori] = useState('Semua')
  const [page, setPage] = useState(1)

  useEffect(() => { document.title = 'Berita Gereja - DSCM Batu'; document.querySelector('meta[name="description"]')?.setAttribute('content', 'Berita dan pengumuman terbaru Gereja DSCM Batu.') }, [])
  useEffect(() => { api.get<Berita[]>('/berita').then(res => setBerita(res.data.filter(b => b.status === 'publish'))).catch(() => setBerita([])).finally(() => setLoading(false)) }, [])

  const kategoriList = useMemo(() => { const cats = new Set(berita.map(b => b.kategori)); return ['Semua', ...Array.from(cats)] }, [berita])
  const filtered = berita.filter(b => { const ms = b.judul.toLowerCase().includes(search.toLowerCase()) || b.ringkasan.toLowerCase().includes(search.toLowerCase()) || b.kategori.toLowerCase().includes(search.toLowerCase()); const mk = filterKategori === 'Semua' || b.kategori === filterKategori; return ms && mk })
  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE)); const safePage = Math.min(page, totalPages)
  const paginated = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE)
  const handlePageChange = (p: number) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Berita Gereja</h1>
            <p className="text-slate-400 mt-1 text-lg">
              Berita dan pengumuman terbaru &bull;{' '}
              <span className="text-indigo-400">{filtered.length} berita</span>
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <input
                type="text"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
                placeholder="🔍  Cari berita atau pengumuman..."
                className="w-full px-5 py-4 rounded-2xl bg-slate-800 border border-slate-700 text-white text-lg placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition"
              />

              {kategoriList.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {kategoriList.map(k => (
                    <button
                      key={k}
                      onClick={() => { setFilterKategori(k); setPage(1) }}
                      className={`px-5 py-2.5 rounded-xl text-base font-semibold transition ${
                        filterKategori === k
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                          : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700 hover:border-slate-600'
                      }`}
                    >
                      {k === 'Semua' ? '\uD83D\uDCCB Semua' : k}
                    </button>
                  ))}
                </div>
              )}

              {filtered.length === 0 ? (
                <div className="glass p-14 text-center">
                  <p className="text-6xl mb-5">{'\uD83D\uDCF0'}</p>
                  <p className="text-white font-bold text-2xl">
                    {berita.length === 0 ? 'Belum ada berita yang diterbitkan' : 'Berita tidak ditemukan'}
                  </p>
                  <p className="text-slate-400 mt-3 text-lg">
                    {berita.length === 0
                      ? 'Berita gereja akan tampil di sini setelah diterbitkan oleh pengurus.'
                      : 'Tidak ada hasil untuk kata kunci atau kategori yang dipilih.'}
                  </p>
                  {(search || filterKategori !== 'Semua') && (
                    <button
                      onClick={() => { setSearch(''); setFilterKategori('Semua'); setPage(1) }}
                      className="mt-5 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-base font-semibold transition"
                    >
                      Reset Filter
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {paginated.map(b => (
                      <article key={b.id} className="glass p-7 flex flex-col hover:scale-[1.01] transition-transform duration-200">
                        <div className="flex items-center justify-between mb-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${WARNA[b.kategori] ?? WARNA.Lainnya}`}>{b.kategori}</span>
                          <span className="text-slate-500 text-sm">
                            {new Date(b.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                          </span>
                        </div>
                        <h2 className="text-xl font-bold text-white leading-snug">{b.judul}</h2>
                        <p className="text-slate-400 mt-3 text-base leading-relaxed flex-1">{b.ringkasan}</p>
                      </article>
                    ))}
                  </div>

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
                          <button key={p} onClick={() => handlePageChange(p)}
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
            </>
          )}
        </div>
      </div>
    </PublicLayout>
  )
}
