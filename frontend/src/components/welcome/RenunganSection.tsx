import { Link } from 'react-router-dom'
import { SectionHeader, SectionLoading, SectionEmpty } from './SharedSections'

interface RenunganSectionProps {
  loading: boolean
  artikel: any[]
}

export default function RenunganSection({ loading, artikel }: RenunganSectionProps) {
  const renunganHariIni = artikel.filter((a: any) => a.kategori === 'Rohani').slice(0, 1)

  return (
    <section id="renungan" className="relative z-10 py-24 px-6 bg-slate-900/40">
      <div className="max-w-7xl mx-auto">
        <SectionHeader label="Renungan" title="Renungan Hari Ini" subtitle="Firman Tuhan yang menguatkan dan menuntun langkah kita hari ini." />

        {loading ? <SectionLoading /> : renunganHariIni.length === 0 ? (
          <SectionEmpty message="Belum ada renungan tersedia" icon="📖" />
        ) : (
          <div className="max-w-3xl mx-auto">
            {renunganHariIni.map((a: any) => (
              <div key={a.id} className="glass p-8 bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-indigo-500/20">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl">📖</span>
                  <div>
                    <h3 className="text-xl font-bold text-white">{a.judul}</h3>
                    <p className="text-indigo-400 text-sm mt-0.5">— {a.penulis || 'Tim Redaksi'}</p>
                  </div>
                </div>
                <p className="text-slate-300 text-base leading-relaxed">{a.ringkasan}</p>
                <div className="mt-6">
                  <Link to="/artikel" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition">
                    Baca Selengkapnya <span>→</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
