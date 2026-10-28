import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronRight, AlertTriangle, Camera, Image as ImageIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import FadeUp from './FadeUp'
import Label from './Label'
import { GallerySkeleton } from './LoadingSkeleton'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'
import type { GaleriAlbum } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function Gallery() {
  const [albums, setAlbums] = useState<GaleriAlbum[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // ?lokasi=beranda → hanya album yang dicentang "Beranda" di panel admin
    api.get<GaleriAlbum[]>('/galeri?lokasi=beranda')
      .then(res => setAlbums(res.data))
      .catch(() => setError('Gagal memuat galeri.'))
      .finally(() => setLoading(false))
  }, [])

  // Revisi klien (2026-10-19): album yang dikaitkan ke Komisi/Bidang sudah
  // tampil di halaman Komisi/Bidang masing-masing → di Beranda hanya album
  // kegiatan umum gereja (Natal, Paskah, dll). Halaman Galeri tetap semua.
  const displayAlbums = loading ? [] : albums
    .filter(a => (a.komisis?.length ?? 0) === 0 && (a.bidangs?.length ?? 0) === 0)
    .slice(0, 4)
  const count = displayAlbums.length

  return (
    <section id="galeri" className="py-16 md:py-20 bg-ink-950 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        {loading ? <GallerySkeleton /> : (
          <>
            {error && (
              <div className="mb-8 p-4 rounded-2xl bg-gold-50/10 border border-gold-500/20 text-ink-300 text-sm flex items-center gap-3">
                <AlertTriangle size={16} className="text-gold-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <FadeUp className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
              <div>
                <Label light>Galeri Jemaat</Label>
                <h2 className="font-display font-bold text-white leading-[1.08] tracking-[-0.01em]" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}>
                  Momen <em className="italic gold-text not-italic">Bersama Kami</em>
                </h2>
              </div>
              <p className="font-sans text-white/38 text-[0.9rem] max-w-xs leading-relaxed">
                Mengabadikan kebersamaan, sukacita, dan pelayanan di Gereja DSCM Batu.
              </p>
            </FadeUp>

            {count === 0 ? (
              <div className="text-center py-16">
                <Camera size={44} className="mx-auto mb-4 text-white/30" />
                <p className="font-display font-bold text-white text-xl mb-2">Belum Ada Galeri</p>
                <p className="font-sans text-white/40 text-sm">Foto dan momen kebersamaan akan tampil di sini setelah ditambahkan.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4" style={{ gridAutoRows: '216px' }}>
                  {displayAlbums.map((album, i) => {
                    let spanClass = ''
                    if (i === 0 && count >= 2) spanClass = 'col-span-2 row-span-2'
                    else if (i === 3) spanClass = 'col-span-2'

                    const imageSrc = getImageUrl(album.image_url) || getImageUrl(album.foto?.[0]?.image_url)

                    return (
                      <Link key={album.id} to={`/galeri/${album.id}`} className={`block ${spanClass}`}>
                        <motion.div
                          initial={{ opacity: 0, y: i === 0 ? 20 : 18, filter: i === 0 ? 'blur(8px)' : 'blur(6px)' }}
                          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                          viewport={{ once: true }}
                          transition={{ duration: i === 0 ? 1.1 : 1.0, delay: i * 0.08, ease }}
                          className="relative h-full w-full rounded-2xl overflow-hidden group cursor-pointer hover:-translate-y-1 transition-transform duration-400"
                        >
                          {imageSrc ? (
                            <img src={imageSrc} alt={album.judul || ''} className="absolute inset-0 w-full h-full object-cover" loading="lazy"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
                          ) : (
                            <div className="absolute inset-0 bg-ivory-100 flex items-center justify-center">
                              <ImageIcon size={44} className="text-ink-200" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/88 via-ink-950/18 to-transparent" />
                          <div className="absolute inset-0 border-2 border-transparent group-hover:border-gold-500/22 rounded-2xl transition-colors duration-500" />
                          <div className={`absolute ${i === 0 && count >= 2 ? 'bottom-7 left-7' : 'bottom-4 left-4'}`}>
                            <div className="font-sans text-gold-400 text-[9.5px] uppercase tracking-[0.28em] font-bold mb-1">
                              {album.foto?.length ? `${album.foto.length} Foto` : ''}
                            </div>
                            <h3 className={`font-display text-white font-bold leading-tight ${i === 0 && count >= 2 ? 'text-[1.6rem]' : 'text-[1.05rem]'}`}>
                              {album.judul || ''}
                            </h3>
                          </div>
                        </motion.div>
                      </Link>
                    )
                  })}
                </div>

                {count > 0 && (
                  <div className="text-center mt-12">
                    <Link to="/galeri" className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-white/50 hover:text-gold-400 transition-colors">
                      Lihat Semua Galeri <ChevronRight size={14} />
                    </Link>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  )
}
