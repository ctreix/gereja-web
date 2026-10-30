import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { getImageUrl } from '@/lib/utils'
import type { GaleriFoto } from '@/types'

/**
 * FotoLightbox — modal lightbox foto galeri (dipakai halaman Galeri,
 * Detail Komisi, dan Detail Bidang). Navigasi keyboard: Escape / panah.
 *
 * Perbaikan 2026-10-30: klik tombol ‹ › tidak lagi "tembus" ke latar (yang
 * menutup lightbox), dan lightbox di-portal ke <body> agar tidak tertutup
 * navbar (lihat catatan stacking context di PengurusModal).
 */
export default function FotoLightbox({
  foto,
  allFotos,
  currentIndex,
  onClose,
  onPrev,
  onNext,
}: {
  foto: GaleriFoto
  allFotos: GaleriFoto[]
  currentIndex: number
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onPrev()
      if (e.key === 'ArrowRight') onNext()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose, onPrev, onNext])

  // Kunci scroll halaman selama lightbox terbuka
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prevOverflow }
  }, [])

  // Tombol di dalam latar: hentikan klik agar tidak memicu onClose milik latar
  const klik = (aksi: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation()
    aksi()
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(20px)' }}
      onClick={onClose}
    >
      <div className="absolute top-6 right-6 flex items-center gap-3 z-10">
        <span className="text-white/40 text-sm font-sans">
          {currentIndex + 1} / {allFotos.length}
        </span>
        <button onClick={klik(onClose)} aria-label="Tutup"
          className="w-12 h-12 rounded-2xl bg-white/8 hover:bg-white/15 border border-white/12 flex items-center justify-center text-white transition"
        >
          <X size={20} />
        </button>
      </div>

      {/* Nav buttons */}
      {currentIndex > 0 && (
        <button onClick={klik(onPrev)} aria-label="Sebelumnya"
          className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-2xl bg-white/8 hover:bg-white/15 border border-white/12 flex items-center justify-center text-white transition z-10"
        >
          <ChevronLeft size={22} />
        </button>
      )}
      {currentIndex < allFotos.length - 1 && (
        <button onClick={klik(onNext)} aria-label="Selanjutnya"
          className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-2xl bg-white/8 hover:bg-white/15 border border-white/12 flex items-center justify-center text-white transition z-10"
        >
          <ChevronRight size={22} />
        </button>
      )}

      <div className="relative w-full max-w-5xl max-h-[85vh]" onClick={e => e.stopPropagation()}>
        <div className="rounded-2xl overflow-hidden bg-ink-950 border border-white/8 shadow-2xl">
          <img
            src={getImageUrl(foto.image_url) || ''}
            alt={foto.filename}
            className="w-full max-h-[75vh] object-contain"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        </div>
        <p className="text-center text-white/70 font-medium mt-4 text-base">{foto.filename}</p>
      </div>
    </div>,
    document.body,
  )
}
