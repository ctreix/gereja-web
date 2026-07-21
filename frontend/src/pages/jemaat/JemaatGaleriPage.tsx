import { useState } from 'react'
import PublicLayout from '@/components/PublicLayout'
import { useLocalStorage } from '@/hooks/useLocalStorage'

// ─── Types ────────────────────────────────────────────────────────────────────

interface GaleriItem {
  id: string
  caption: string
  emoji: string
  keterangan: string
  bg?: string
}

// ─── Lightbox Modal ───────────────────────────────────────────────────────────

function Lightbox({ item, onClose }: { item: GaleriItem; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(16px)' }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg animate-[fadeIn_0.2s_ease]"
        onClick={e => e.stopPropagation()}
      >
        {/* Close button — besar agar mudah ditekan lansia */}
        <button
          onClick={onClose}
          aria-label="Tutup"
          className="absolute -top-16 right-0 w-14 h-14 rounded-2xl bg-slate-700 hover:bg-slate-600 flex items-center justify-center text-white text-2xl font-bold transition"
        >
          ✕
        </button>

        {/* Main Artwork */}
        <div
          className={`aspect-video rounded-2xl bg-gradient-to-br ${item.bg ?? 'from-slate-700 to-slate-800'} flex flex-col items-center justify-center gap-4 border border-slate-600 shadow-2xl`}
        >
          <span className="text-9xl">{item.emoji}</span>
        </div>

        {/* Caption */}
        <p className="text-center text-white font-bold mt-6 text-2xl">{item.caption}</p>
        {item.keterangan && (
          <p className="text-center text-slate-400 mt-2 text-lg">{item.keterangan}</p>
        )}

        <p className="text-center text-slate-600 text-sm mt-4">
          Klik di luar foto atau tombol ✕ untuk menutup
        </p>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function JemaatGaleriPage() {
  const [galeri] = useLocalStorage<GaleriItem[]>('dscm_galeri', [])
  const [selected, setSelected] = useState<GaleriItem | null>(null)

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
      {selected && <Lightbox item={selected} onClose={() => setSelected(null)} />}

      <div className="space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white">Galeri Foto</h1>
          <p className="text-slate-400 mt-1 text-lg">
            Momen-momen berharga kegiatan gereja •{' '}
            <span className="text-indigo-400">{galeri.length} foto</span>
          </p>
        </div>

        {/* ── Empty State ──── */}
        {galeri.length === 0 && (
          <div className="glass p-14 text-center">
            <p className="text-6xl mb-5">🖼️</p>
            <p className="text-white font-bold text-2xl">Belum ada foto dalam galeri</p>
            <p className="text-slate-400 mt-3 text-lg">
              Foto kegiatan gereja akan tampil di sini setelah diunggah oleh pengurus.
            </p>
          </div>
        )}

        {/* ── Hint ──────────── */}
        {galeri.length > 0 && (
          <p className="text-slate-500 text-base">
            💡 Klik pada foto untuk melihat dalam ukuran yang lebih besar
          </p>
        )}

        {/* ── Grid ─────────── */}
        {galeri.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {galeri.map(item => (
              <button
                key={item.id}
                onClick={() => setSelected(item)}
                className={`aspect-square rounded-2xl bg-gradient-to-br ${item.bg ?? 'from-slate-700 to-slate-800'} border border-slate-700 hover:border-indigo-500/50 flex flex-col items-center justify-center gap-3 hover:scale-[1.04] transition-all duration-200 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              >
                <span className="text-5xl group-hover:scale-110 transition-transform duration-200">
                  {item.emoji}
                </span>
                <span className="text-white text-sm font-semibold px-3 text-center leading-tight group-hover:text-indigo-300 transition-colors">
                  {item.caption}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
          </div>
    </PublicLayout>
  )
}

