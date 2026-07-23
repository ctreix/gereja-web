import { useState, useEffect } from 'react'
import PublicLayout from '@/components/PublicLayout'
import api from '@/lib/api'
import type { GaleriAlbum, GaleriFoto } from '@/types'

// ─── Lightbox Modal ───────────────────────────────────────────────────────────

function Lightbox({ foto, albumJudul, onClose }: { foto: GaleriFoto; albumJudul: string; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(16px)' }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl animate-[fadeIn_0.2s_ease]"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Tutup"
          className="absolute -top-16 right-0 w-14 h-14 rounded-2xl bg-slate-700 hover:bg-slate-600 flex items-center justify-center text-white text-2xl font-bold transition"
        >
          ✕
        </button>

        <div className="rounded-2xl overflow-hidden bg-slate-900 border border-slate-700 shadow-2xl">
          <img
            src={foto.data_url}
            alt={foto.filename}
            className="w-full max-h-[70vh] object-contain"
          />
        </div>

        <p className="text-center text-white font-bold mt-6 text-2xl">{albumJudul}</p>
        <p className="text-center text-slate-400 mt-2 text-lg">{foto.filename}</p>
        <p className="text-center text-slate-600 text-sm mt-4">
          Klik di luar foto atau tombol ✕ untuk menutup
        </p>
      </div>
    </div>
  )
}

// ─── Album Card ───────────────────────────────────────────────────────────────

function AlbumCard({ album, onClick }: { album: GaleriAlbum; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="glass overflow-hidden hover:scale-[1.02] transition-transform duration-200 cursor-pointer w-full text-left group"
    >
      {/* Cover */}
      <div className="aspect-[4/3] bg-slate-800 relative overflow-hidden">
        {album.cover_image ? (
          <img
            src={album.cover_image}
            alt={album.judul}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-5xl opacity-30">🖼️</span>
          </div>
        )}
        {/* Photo count badge */}
        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-900/70 text-white text-xs font-medium backdrop-blur-sm">
          {album.foto.length} foto
        </div>
      </div>

      {/* Info */}
      <div className="p-5">
        <h3 className="font-bold text-white text-lg leading-snug mb-1 group-hover:text-indigo-300 transition-colors">
          {album.judul}
        </h3>
        <p className="text-slate-500 text-sm">
          {new Date(album.created_at).toLocaleDateString('id-ID', {
            day: '2-digit', month: 'long', year: 'numeric',
          })}
        </p>
        {album.deskripsi && (
          <p className="text-slate-400 text-sm leading-relaxed line-clamp-2 mt-2">
            {album.deskripsi}
          </p>
        )}
      </div>
    </button>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function JemaatGaleriPage() {
  useEffect(() => {
    document.title = 'Galeri Foto - DSCM Batu'
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'Dokumentasi foto kegiatan gereja DSCM Batu. Lihat momen-momen berharga ibadah, persekutuan, dan pelayanan.')
  }, [])

  const [albums, setAlbums] = useState<GaleriAlbum[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAlbum, setSelectedAlbum] = useState<GaleriAlbum | null>(null)
  const [lightboxFoto, setLightboxFoto] = useState<GaleriFoto | null>(null)

  useEffect(() => {
    api.get<GaleriAlbum[]>('/galeri')
      .then(res => setAlbums(res.data.filter(a => a.status === 'publish')))
      .catch(() => setAlbums([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        {/* Lightbox */}
        {lightboxFoto && selectedAlbum && (
          <Lightbox
            foto={lightboxFoto}
            albumJudul={selectedAlbum.judul}
            onClose={() => setLightboxFoto(null)}
          />
        )}

        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-white">Galeri Foto</h1>
            <p className="text-slate-400 mt-1 text-lg">
              {selectedAlbum
                ? `Foto dalam album "${selectedAlbum.judul}"`
                : `Momen-momen berharga kegiatan gereja • ${albums.length} album`}
            </p>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {/* Back button when viewing album */}
          {selectedAlbum && !loading && (
            <button
              onClick={() => { setSelectedAlbum(null); setLightboxFoto(null) }}
              className="px-5 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-medium transition"
            >
              ← Kembali ke Album
            </button>
          )}

          {/* Album grid view */}
          {!selectedAlbum && !loading && albums.length === 0 && (
            <div className="glass p-14 text-center">
              <p className="text-6xl mb-5">🖼️</p>
              <p className="text-white font-bold text-2xl">Belum ada album galeri</p>
              <p className="text-slate-400 mt-3 text-lg">
                Foto kegiatan gereja akan tampil di sini setelah diterbitkan oleh pengurus.
              </p>
            </div>
          )}

          {!selectedAlbum && !loading && albums.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {albums.map(album => (
                <AlbumCard
                  key={album.id}
                  album={album}
                  onClick={() => setSelectedAlbum(album)}
                />
              ))}
            </div>
          )}

          {/* Foto grid inside album */}
          {selectedAlbum && !loading && (
            <div className="space-y-4">
              {selectedAlbum.deskripsi && (
                <p className="text-slate-400 text-base leading-relaxed">{selectedAlbum.deskripsi}</p>
              )}

              {selectedAlbum.foto.length === 0 ? (
                <div className="glass p-14 text-center">
                  <p className="text-6xl mb-5">📸</p>
                  <p className="text-white font-bold text-2xl">Belum ada foto dalam album ini</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {selectedAlbum.foto.map(foto => (
                    <button
                      key={foto.id}
                      onClick={() => setLightboxFoto(foto)}
                      className="aspect-square rounded-2xl overflow-hidden bg-slate-800 border border-slate-700 hover:border-indigo-500/50 hover:scale-[1.04] transition-all duration-200 cursor-pointer group"
                    >
                      <img
                        src={foto.data_url}
                        alt={foto.filename}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  )
}
