import { Link } from 'react-router-dom'
import { SectionHeader, SectionLoading, SectionEmpty } from './SharedSections'

const ARTIKEL_EMOJI: Record<string, string> = {
  Rohani: '📖', Parenting: '👨‍👩‍👧', Psikologi: '🧠', Pendidikan: '🎓', Keluarga: '🏡',
}
const ARTIKEL_WARNA: Record<string, string> = {
  Rohani: 'from-indigo-500/10 to-violet-500/10', Parenting: 'from-pink-500/10 to-rose-500/10',
  Psikologi: 'from-teal-500/10 to-cyan-500/10', Pendidikan: 'from-amber-500/10 to-yellow-500/10',
  Keluarga: 'from-emerald-500/10 to-green-500/10',
}
const ARTIKEL_BORDER: Record<string, string> = {
  Rohani: 'border-indigo-500/20', Parenting: 'border-pink-500/20',
  Psikologi: 'border-teal-500/20', Pendidikan: 'border-amber-500/20',
  Keluarga: 'border-emerald-500/20',
}

interface ArtikelSectionProps {
  loading: boolean
  artikel: any[]
}

export default function ArtikelSection({ loading, artikel }: ArtikelSectionProps) {
  const preview = artikel.slice(0, 3)

  return (
    <section id="artikel" className="relative z-10 py-24 px-6 bg-slate-900/40">
      <div className="max-w-7xl mx-auto">
        <SectionHeader label="Artikel" title="Renungan & Pengetahuan" subtitle="Diperkaya dengan tulisan rohani, parenting, psikologi, pendidikan, dan keluarga untuk kehidupan Anda." />

        {loading ? <SectionLoading /> : preview.length === 0 ? (
          <SectionEmpty message="Belum ada artikel yang diterbitkan" icon="📝" />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {preview.map((a: any) => (
                <article key={a.id} className={`glass p-6 bg-gradient-to-br ${ARTIKEL_WARNA[a.kategori] || 'from-slate-500/10 to-slate-600/10'} border ${ARTIKEL_BORDER[a.kategori] || 'border-slate-500/20'} hover:scale-[1.02] transition-transform duration-200 flex flex-col`}>
                  <div className="text-4xl mb-4">{ARTIKEL_EMOJI[a.kategori] || '📄'}</div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-full bg-slate-700 text-slate-300 text-xs font-medium">{a.kategori}</span>
                    <span className="text-slate-600 text-xs">{new Date(a.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-2 leading-snug flex-1">{a.judul}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-4">{a.ringkasan}</p>
                  <p className="text-indigo-400 text-xs font-medium">— {a.penulis || 'Tim Redaksi'}</p>
                </article>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link to="/artikel" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:text-indigo-200 font-semibold text-sm transition-all duration-200">
                Lihat Semua Artikel <span>→</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
