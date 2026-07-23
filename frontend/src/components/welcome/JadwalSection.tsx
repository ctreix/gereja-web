import { forwardRef } from 'react'
import { Link } from 'react-router-dom'
import { SectionHeader, SectionLoading, SectionEmpty } from './SharedSections'
import type { JadwalIbadah } from '@/types'

interface JadwalSectionProps {
  loading: boolean
  error: string
  jadwal: JadwalIbadah[]
}

const JadwalSection = forwardRef<HTMLElement, JadwalSectionProps>(({ loading, error, jadwal }, ref) => {
  const preview = [...jadwal].slice(0, 3)

  return (
    <section id="jadwal" ref={ref} className="relative z-10 py-24 px-6 bg-slate-900/40">
      <div className="max-w-7xl mx-auto">
        <SectionHeader label="Jadwal Ibadah" title="Bergabunglah Bersama Kami" subtitle="Kami menyambut Anda di setiap ibadah dengan tangan terbuka dan hati yang penuh syukur." />

        {loading ? <SectionLoading /> : error ? (
          <div className="glass p-8 text-center border border-red-500/30">
            <p className="text-red-400 font-medium">{error}</p>
          </div>
        ) : preview.length === 0 ? (
          <SectionEmpty message="Belum ada jadwal ibadah" icon="📅" />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {preview.map(item => (
                <div key={item.id} className="glass p-6 hover:scale-[1.02] transition-transform duration-200">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold mb-4 bg-indigo-500/20 text-indigo-300">
                    {item.hari}
                  </span>
                  <h3 className="text-lg font-bold text-white mb-4">{item.nama_ibadah}</h3>
                  <div className="space-y-2 text-sm">
                    <p className="flex justify-between text-slate-400"><span>⏰ Waktu</span><span className="text-white font-medium">{item.jam_mulai.slice(0, 5)} WIB</span></p>
                    <p className="flex justify-between text-slate-400"><span>👤 Pelayan</span><span className="text-indigo-400 font-medium">{item.pendeta}</span></p>
                    <p className="flex justify-between text-slate-400"><span>📍 Lokasi</span><span className="text-white">{item.lokasi}</span></p>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link to="/jadwal" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:text-indigo-200 font-semibold text-sm transition-all duration-200">
                Lihat Semua Jadwal <span>→</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  )
})

JadwalSection.displayName = 'JadwalSection'
export default JadwalSection
