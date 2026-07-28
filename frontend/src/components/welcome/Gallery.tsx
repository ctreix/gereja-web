import { motion } from 'framer-motion'
import FadeUp from './FadeUp'
import Label from './Label'
import type { GaleriAlbum } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

interface GalleryProps {
  albums: GaleriAlbum[]
  loading?: boolean
}

export default function Gallery({ albums, loading }: GalleryProps) {
  if (loading) {
    return (
      <section id="gallery" className="py-36 md:py-48 bg-ink-950">
        <div className="max-w-7xl mx-auto px-6 sm:px-12">
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-gold-600 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      </section>
    )
  }

  // Fallback data
  const displayAlbums = albums.length > 0 ? albums.slice(0, 4) : [
    { id: 0, judul: 'Ibadah Raya & Penyembahan', foto: [] as any[], cover_image: '/assets/hero.png' },
    { id: 1, judul: 'Youth Impact Retreat 2026', foto: [] as any[], cover_image: '/assets/youth.png' },
    { id: 2, judul: 'Esther Ministry', foto: [] as any[], cover_image: '/assets/women.png' },
    { id: 3, judul: 'Sekolah Minggu Joy Kids', foto: [] as any[], cover_image: '/assets/kids.png' },
  ] as GaleriAlbum[]

  return (
    <section id="gallery" className="py-36 md:py-48 bg-ink-950">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        <FadeUp className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <Label light>Galeri Jemaat</Label>
            <h2
              className="font-display font-bold text-white leading-[1.08] tracking-[-0.01em]"
              style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}
            >
              Momen{' '}
              <em className="italic gold-text not-italic">Bersama Kami</em>
            </h2>
          </div>
          <p className="font-sans text-white/38 text-[0.9rem] max-w-xs leading-relaxed">
            Mengabadikan kebersamaan, sukacita, dan pelayanan di Gereja DSCM Batu.
          </p>
        </FadeUp>

        {/* Bento grid: large (2×2) + 3 smaller */}
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
          style={{ gridAutoRows: '216px' }}
        >
          {/* Large featured: 2 cols × 2 rows */}
          <motion.div
            initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, ease }}
            className="col-span-2 row-span-2 relative rounded-3xl overflow-hidden group cursor-pointer"
          >
            <img src={displayAlbums[0]?.cover_image || '/assets/hero.png'} alt={displayAlbums[0]?.judul || 'Galeri DSCM'}
              className="ministry-img absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/88 via-ink-950/18 to-transparent" />
            <div className="absolute inset-0 border-2 border-transparent group-hover:border-gold-500/22 rounded-3xl transition-colors duration-500" />
            <div className="absolute bottom-7 left-7">
              <div className="font-sans text-gold-400 text-[10px] uppercase tracking-[0.3em] font-bold mb-2">{displayAlbums[0] && 'foto' in displayAlbums[0] && Array.isArray((displayAlbums[0] as any).foto) ? `${(displayAlbums[0] as any).foto.length} Foto` : 'Galeri'}</div>
              <h3 className="font-display text-white font-bold" style={{ fontSize: '1.6rem', lineHeight: 1.15 }}>
                {displayAlbums[0]?.judul || 'Galeri DSCM'}
              </h3>
            </div>
          </motion.div>

          {/* Youth */}
          <motion.div
            initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true }}
            transition={{ duration: 1.0, delay: 0.08, ease }}
            className="relative rounded-2xl overflow-hidden group cursor-pointer"
          >
            <img src={displayAlbums[1]?.cover_image || '/assets/youth.png'} alt={displayAlbums[1]?.judul || 'Youth'}
              className="ministry-img absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 to-transparent" />
            <div className="absolute inset-0 border-2 border-transparent group-hover:border-gold-500/22 rounded-2xl transition-colors duration-500" />
            <div className="absolute bottom-4 left-4">
              <div className="font-sans text-gold-400 text-[9.5px] uppercase tracking-[0.28em] font-bold mb-1">
                {displayAlbums[1] && 'foto' in displayAlbums[1] && Array.isArray((displayAlbums[1] as any).foto) ? `${(displayAlbums[1] as any).foto.length} Foto` : 'Galeri'}
              </div>
              <h3 className="font-display text-white font-semibold text-[1.05rem] leading-tight">{displayAlbums[1]?.judul || 'Youth Impact'}</h3>
            </div>
          </motion.div>

          {/* Women */}
          <motion.div
            initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true }}
            transition={{ duration: 1.0, delay: 0.14, ease }}
            className="relative rounded-2xl overflow-hidden group cursor-pointer"
          >
            <img src={displayAlbums[2]?.cover_image || '/assets/women.png'} alt={displayAlbums[2]?.judul || 'Wanita'}
              className="ministry-img absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 to-transparent" />
            <div className="absolute inset-0 border-2 border-transparent group-hover:border-gold-500/22 rounded-2xl transition-colors duration-500" />
            <div className="absolute bottom-4 left-4">
              <div className="font-sans text-gold-400 text-[9.5px] uppercase tracking-[0.28em] font-bold mb-1">
                {displayAlbums[2] && 'foto' in displayAlbums[2] && Array.isArray((displayAlbums[2] as any).foto) ? `${(displayAlbums[2] as any).foto.length} Foto` : 'Galeri'}
              </div>
              <h3 className="font-display text-white font-semibold text-[1.05rem] leading-tight">{displayAlbums[2]?.judul || 'Esther Ministry'}</h3>
            </div>
          </motion.div>

          {/* Kids — spans 2 cols */}
          <motion.div
            initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true }}
            transition={{ duration: 1.0, delay: 0.2, ease }}
            className="col-span-2 relative rounded-2xl overflow-hidden group cursor-pointer"
          >
            <img src={displayAlbums[3]?.cover_image || '/assets/kids.png'} alt={displayAlbums[3]?.judul || 'Joy Kids'}
              className="ministry-img absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 to-transparent" />
            <div className="absolute inset-0 border-2 border-transparent group-hover:border-gold-500/22 rounded-2xl transition-colors duration-500" />
            <div className="absolute bottom-4 left-5">
              <div className="font-sans text-gold-400 text-[9.5px] uppercase tracking-[0.28em] font-bold mb-1">
                {displayAlbums[3] && 'foto' in displayAlbums[3] && Array.isArray((displayAlbums[3] as any).foto) ? `${(displayAlbums[3] as any).foto.length} Foto` : 'Galeri'}
              </div>
              <h3 className="font-display text-white font-semibold text-[1.05rem] leading-tight">{displayAlbums[3]?.judul || 'Joy Kids'}</h3>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
