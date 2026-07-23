import { useState, useEffect } from 'react'
import { SectionHeader, SectionLoading, SectionEmpty } from './SharedSections'
import KomisiModal from './KomisiModal'

interface KomisiSectionProps {
  loading: boolean
  komisi: any[]
}

export default function KomisiSection({ loading, komisi }: KomisiSectionProps) {
  const [selectedKomisi, setSelectedKomisi] = useState<any | null>(null)

  // Escape key to close modal
  useEffect(() => {
    if (!selectedKomisi) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedKomisi(null)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [selectedKomisi])

  return (
    <section id="komisi" className="relative z-10 py-24 px-6">
      {selectedKomisi && <KomisiModal komisi={selectedKomisi} onClose={() => setSelectedKomisi(null)} />}

      <div className="max-w-7xl mx-auto">
        <SectionHeader label="Komisi & Bidang" title="Pelayanan Untuk Semua" subtitle="Temukan komunitas pelayanan yang tepat untuk Anda. Klik pada kartu untuk mengetahui lebih lanjut." />

        {loading ? <SectionLoading /> : komisi.length === 0 ? (
          <SectionEmpty message="Belum ada komisi terdaftar" icon="🏛️" />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {komisi.map((k: any) => (
                <button
                  key={k.id}
                  onClick={() => setSelectedKomisi(k)}
                  className={`glass text-left p-7 bg-gradient-to-br ${k.warna || 'from-slate-500/10 to-slate-600/10'} border ${k.border || 'border-slate-500/30'} hover:scale-[1.03] hover:shadow-xl transition-all duration-200 cursor-pointer group w-full`}
                >
                  <div className="flex items-start justify-between mb-5">
                    <div className="text-4xl">{k.icon || '🏛️'}</div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${k.badge || 'bg-slate-500/20 text-slate-300'}`}>Detail →</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-300 transition-colors">{k.nama}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{k.deskripsi}</p>
                </button>
              ))}
            </div>
            <p className="text-center text-slate-600 text-sm mt-8">✦ Klik pada kartu untuk melihat profil dan informasi lengkap ✦</p>
          </>
        )}
      </div>
    </section>
  )
}
