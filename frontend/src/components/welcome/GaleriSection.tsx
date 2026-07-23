import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SectionHeader, SectionLoading, SectionEmpty } from './SharedSections'
import type { GaleriAlbum, GaleriFoto } from '@/types'

interface GaleriSectionProps {
  loading: boolean
  galeri: GaleriAlbum[]
}

export default function GaleriSection({ loading, galeri }: GaleriSectionProps) {
  const preview = galeri.slice(0, 6)

  // Inline lightbox state
  const [selectedFoto, setSelectedFoto] = useState<GaleriFoto | null>(null)
  const [lightboxAlbum, setLightboxAlbum] = useState<GaleriAlbum | null>(null)

  // Escape key to close lightbox
  useEffect(() => {
    if (!lightboxAlbum && !selectedFoto) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedFoto(null)
        setLightboxAlbum(null)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [lightboxAlbum, selectedFoto])

  const openAlbum = (album: GaleriAlbum) => {
    if (album.foto && album.foto.length > 0) {
      setLightboxAlbum(album)
      setSelectedFoto(album.foto[0])
    }
  }

  const closeLightbox = () => {
    setSelectedFoto(null)
    setLightboxAlbum(null)
  }

  const navigateFoto = (direction: -1 | 1) => {
    if (!lightboxAlbum || !selectedFoto) return
    const idx = lightboxAlbum.foto.findIndex(f => f.id === selectedFoto.id)
    const newIdx = idx + direction
    if (newIdx >= 0 && newIdx < lightboxAlbum.foto.length) {
      setSelectedFoto(lightboxAlbum.foto[newIdx])
    }
  }

  return (
    <section id="galeri" className="relative z-10 py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <SectionHeader label="Galeri" title="Momen Bersama" subtitle="Setiap gambar adalah kenangan indah dari perjalanan iman kita bersama." />

        {loading ? <SectionLoading /> : preview.length === 0 ? (
          <SectionEmpty message="Belum ada album galeri" icon="🖼️" />
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {preview.map(album => (
                <button
                  key={album.id}
                  onClick={() => openAlbum(album)}
                  className="glass overflow-hidden group hover:scale-[1.02] transition-transform duration-200 cursor-pointer text-left"
                >
                  <div className="aspect-[4/3] bg-slate-800 relative overflow-hidden">
                    {album.cover_image ? (
                      <img src={album.cover_image} alt={album.judul} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><span className="text-5xl opacity-30">🖼️</span></div>
                    )}
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-900/70 text-white text-xs font-medium backdrop-blur-sm">
                      {album.foto?.length || 0} foto
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-white text-sm leading-snug group-hover:text-indigo-300 transition-colors">{album.judul}</h3>
                    {album.deskripsi && <p className="text-slate-500 text-xs mt-1 line-clamp-1">{album.deskripsi}</p>}
                  </div>
                </button>
              ))}
            </div>

            {/* Album Lightbox */}
            {lightboxAlbum && selectedFoto && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(16px)' }} onClick={closeLightbox}>
                <div className="relative w-full max-w-4xl" onClick={e => e.stopPropagation()}>
                  <button onClick={closeLightbox} className="absolute -top-14 right-0 w-12 h-12 rounded-2xl bg-slate-700 hover:bg-slate-600 flex items-center justify-center text-white text-xl font-bold transition z-10">✕</button>
                  <div className="flex items-center justify-center max-h-[80vh] overflow-hidden rounded-2xl bg-slate-900 border border-slate-700">
                    <img src={selectedFoto.data_url} alt={selectedFoto.filename} className="max-w-full max-h-[80vh] object-contain rounded-2xl" />
                  </div>
                  <p className="text-center text-white font-semibold mt-4 text-lg truncate px-4">{lightboxAlbum.judul}</p>
                  {lightboxAlbum.foto && lightboxAlbum.foto.length > 1 && (
                    <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between pointer-events-none px-2">
                      {lightboxAlbum.foto.findIndex(f => f.id === selectedFoto.id) > 0 && (
                        <button onClick={() => navigateFoto(-1)} className="pointer-events-auto w-12 h-12 rounded-full bg-slate-800/80 hover:bg-slate-700 flex items-center justify-center text-white text-2xl transition">‹</button>
                      )}
                      {lightboxAlbum.foto.findIndex(f => f.id === selectedFoto.id) < lightboxAlbum.foto.length - 1 && (
                        <button onClick={() => navigateFoto(1)} className="pointer-events-auto w-12 h-12 rounded-full bg-slate-800/80 hover:bg-slate-700 flex items-center justify-center text-white text-2xl transition">›</button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="text-center mt-8">
              <Link to="/galeri" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:text-indigo-200 font-semibold text-sm transition-all duration-200">
                Lihat Semua Galeri <span>→</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
