import { Link } from 'react-router-dom'
import { SectionHeader, SectionLoading, SectionEmpty } from './SharedSections'

const KATEGORI_WARNA: Record<string, string> = {
  Pengumuman: 'bg-indigo-500/20 text-indigo-300', Event: 'bg-orange-500/20 text-orange-300',
  Sosial: 'bg-emerald-500/20 text-emerald-300', Misi: 'bg-violet-500/20 text-violet-300',
}

interface BeritaSectionProps {
  loading: boolean
  berita: any[]
}

export default function BeritaSection({ loading, berita }: BeritaSectionProps) {
  const preview = berita.slice(0, 3)

  return (
    <section id="berita" className="relative z-10 py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <SectionHeader label="Berita" title="Berita Terbaru Gereja" subtitle="Tetap terhubung dengan semua pengumuman, kegiatan, dan kabar gembira dari gereja kita." />

        {loading ? <SectionLoading /> : preview.length === 0 ? (
          <SectionEmpty message="Belum ada berita yang diterbitkan" icon="📰" />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {preview.map((item: any) => (
                <article key={item.id} className="glass p-6 hover:scale-[1.02] transition-transform duration-200 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${KATEGORI_WARNA[item.kategori] || 'bg-slate-500/20 text-slate-300'}`}>{item.kategori}</span>
                    <span className="text-slate-500 text-xs">{new Date(item.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-3 leading-snug flex-1">{item.judul}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{item.ringkasan}</p>
                </article>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link to="/berita" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:text-indigo-200 font-semibold text-sm transition-all duration-200">
                Lihat Semua Berita <span>→</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
