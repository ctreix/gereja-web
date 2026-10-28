import { useState } from 'react'
import { motion } from 'framer-motion'
import { Camera } from 'lucide-react'
import FotoLightbox from '@/components/FotoLightbox'
import OrnamenLatar from '@/components/OrnamenLatar'
import { getImageUrl } from '@/lib/utils'
import type { GaleriAlbum, GaleriFoto } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

/**
 * FotoKegiatan — section "Dokumentasi Kegiatan" untuk halaman Detail
 * Komisi & Detail Bidang. Menampilkan album galeri yang dikaitkan ke
 * entitas via pivot (galeri_album_komisi / galeri_album_bidang),
 * dikelompokkan per album dengan lightbox.
 *
 * Data: `albums` dari relasi `galeri_albums` di respons detail (sudah
 * memuat relasi `foto` dan difilter publish oleh backend).
 */
export default function FotoKegiatan({ albums, delay = 0 }: { albums: GaleriAlbum[]; delay?: number }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  // Semua foto dari semua album (untuk navigasi lightbox lintas album)
  const items: { album: GaleriAlbum; foto: GaleriFoto }[] = albums.flatMap(album =>
    (album.foto || []).map(foto => ({ album, foto }))
  )
  const indexByFotoId = new Map<number, number>()
  items.forEach((it, i) => indexByFotoId.set(it.foto.id, i))
  const total = items.length

  const handlePrev = () => setLightboxIndex(i => (i !== null ? (i > 0 ? i - 1 : total - 1) : i))
  const handleNext = () => setLightboxIndex(i => (i !== null ? (i < total - 1 ? i + 1 : 0) : i))

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease }}
      className="relative bg-ink-950 border border-white/10 rounded-3xl p-6 sm:p-8 md:p-10 mb-6"
    >
      {/* Revisi klien (2026-10-16/19): latar gelap berornamen emas senada dengan
          halaman detail album Galeri — bukan kotak putih / hitam polos.
          Sengaja TANPA overflow-hidden: FotoLightbox dirender di dalam kotak ini. */}
      <OrnamenLatar className="rounded-3xl" sudut />

      <div className="relative flex flex-wrap items-center gap-2 mb-5">
        <Camera size={16} className="text-gold-500" />
        <h2 className="font-display font-bold text-white text-lg">Dokumentasi Kegiatan</h2>
        {total > 0 && (
          <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white/70 text-sm font-medium whitespace-nowrap">
            {total} foto
          </span>
        )}
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && items[lightboxIndex] && (
        <FotoLightbox
          foto={items[lightboxIndex].foto}
          allFotos={items.map(it => it.foto)}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onPrev={handlePrev}
          onNext={handleNext}
        />
      )}

      {total === 0 ? (
        <div className="relative p-6 rounded-2xl bg-white/5 border border-white/10 text-white/60 text-sm leading-relaxed">
          Dokumentasi kegiatan akan tampil di sini setelah diunggah oleh pengurus gereja.
        </div>
      ) : (
        <div className="relative space-y-8">
          {albums.map(album => {
            const fotos = album.foto || []
            if (fotos.length === 0) return null
            return (
              <div key={album.id}>
                <div className="flex items-center gap-2.5 mb-4">
                  <h3 className="font-display font-bold text-white text-base">{album.judul}</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white/70 text-xs font-medium whitespace-nowrap">
                    {fotos.length} foto
                  </span>
                  {album.deskripsi && (
                    <span className="hidden md:inline text-white/45 text-xs truncate max-w-[240px]">— {album.deskripsi}</span>
                  )}
                </div>
                <div className="columns-2 sm:columns-3 lg:columns-4 space-y-3">
                  {fotos.map((foto, i) => (
                    <motion.button
                      key={foto.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: i * 0.03, ease }}
                      onClick={() => setLightboxIndex(indexByFotoId.get(foto.id) ?? 0)}
                      className="break-inside-avoid relative rounded-2xl overflow-hidden bg-white/5 border border-white/10 hover:border-gold-400/60 hover:shadow-[0_6px_28px_rgba(202,145,24,0.18)] transition-all duration-300 cursor-pointer group w-full"
                    >
                      <img
                        src={getImageUrl(foto.image_url) || ''}
                        alt={foto.filename || album.judul}
                        loading="lazy"
                        className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                      />
                      <div className="absolute inset-0 bg-gold-600/0 group-hover:bg-gold-600/5 transition-colors duration-300" />
                    </motion.button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}
