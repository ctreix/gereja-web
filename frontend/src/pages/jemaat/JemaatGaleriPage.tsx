import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GridPageSkeleton } from '@/components/PageSkeleton'
import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus'
import ExploreNav from '@/components/ExploreNav'
import PublicLayout from '@/components/PublicLayout'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'
import { BRAND_SHORT } from '@/config/brand'
import type { Bidang, GaleriAlbum, Komisi } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

// ─── Album Card ───────────────────────────────────────────────────────────────

function AlbumCard({ album, index, kaitan }: {
  album: GaleriAlbum
  index: number
  /** Entitas yang dikaitkan (Komisi/Bidang) — badge pada kartu */
  kaitan: { type: 'komisi' | 'bidang'; nama: string; icon?: string | null } | null
}) {
  return (
    <Link to={`/galeri/${album.id}`} className="block">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.8, delay: index * 0.06, ease }}
        className="bg-white border border-ivory-200 rounded-2xl overflow-hidden hover:shadow-[0_8px_32px_rgba(18,18,17,0.08)] hover:-translate-y-1 transition-all duration-400 group cursor-pointer"
      >
        {/* Cover */}
        <div className="aspect-[4/3] bg-ivory-200 relative overflow-hidden">
          {getImageUrl(album.image_url) || getImageUrl(album.foto?.[0]?.image_url) ? (
            <img
              src={getImageUrl(album.image_url) || getImageUrl(album.foto?.[0]?.image_url) || ''}
              alt={album.judul}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-5xl opacity-30">🖼️</span>
            </div>
          )}
          {/* Photo count badge */}
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-ink-950/70 text-white text-xs font-medium backdrop-blur-sm">
            {album.foto.length} foto
          </div>
          {/* Hover overlay */}
          <div className="absolute inset-0 bg-gold-600/0 group-hover:bg-gold-600/10 transition-colors duration-500" />
        </div>

        {/* Info */}
        <div className="p-5">
          <h3 className="font-display font-bold text-ink-950 text-lg leading-snug mb-1 group-hover:text-gold-700 transition-colors">
            {album.judul}
          </h3>
          <p className="text-ink-400 text-sm">
            {new Date(album.created_at).toLocaleDateString('id-ID', {
              day: '2-digit', month: 'long', year: 'numeric',
            })}
          </p>
          {album.deskripsi && (
            <p className="text-ink-500 text-sm leading-relaxed line-clamp-2 mt-2">
              {album.deskripsi}
            </p>
          )}
          {kaitan && (
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium mt-3 ${kaitan.type === 'komisi' ? 'bg-gold-50 text-gold-700 border border-gold-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
              {kaitan.icon || (kaitan.type === 'komisi' ? '🕊️' : '📋')} {kaitan.nama}
            </span>
          )}
          <div className="flex items-center gap-1 text-gold-600 text-[10px] font-bold uppercase tracking-[0.15em] mt-4 opacity-0 group-hover:opacity-100 transition-all duration-300">
            Lihat Album <ChevronRight size={11} />
          </div>
        </div>
      </motion.div>
    </Link>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function GaleriPage() {
  useEffect(() => {
    document.title = `Galeri Foto - ${BRAND_SHORT}`
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'Dokumentasi foto kegiatan gereja DSCM Batu.')
  }, [])

  const [albums, setAlbums] = useState<GaleriAlbum[]>([])
  const [loading, setLoading] = useState(true)

  // Daftar Komisi & Bidang — lookup nama untuk badge kaitan pada kartu album
  const [komisiList, setKomisiList] = useState<Komisi[]>([])
  const [bidangList, setBidangList] = useState<Bidang[]>([])

  // loadingRef: cegah request bertumpuk (initial load + refetch background).
  const loadingRef = useRef(false)

  const loadData = useCallback(async (background = false) => {
    if (loadingRef.current) return
    loadingRef.current = true
    if (!background) setLoading(true)
    try {
      const res = await api.get<GaleriAlbum[]>('/galeri')
      setAlbums(res.data)
    } catch {
      // Refetch background gagal → pertahankan data lama yang sedang tampil.
      if (!background) setAlbums([])
    } finally {
      loadingRef.current = false
      if (!background) setLoading(false)
    }
  }, [])

  // Muat daftar komisi & bidang (publik) untuk menampilkan nama pada badge kaitan
  const loadKaitan = useCallback(async () => {
    try {
      const [k, b] = await Promise.all([
        api.get<Komisi[]>('/komisi'),
        api.get<Bidang[]>('/bidang'),
      ])
      setKomisiList(k.data)
      setBidangList(b.data)
    } catch {
      // Badge bersifat tambahan — gagal muat tidak memblokir halaman
    }
  }, [])

  useEffect(() => { void loadKaitan() }, [loadKaitan])

  useEffect(() => { void loadData() }, [loadData])

  // Refetch diam-diam saat tab kembali aktif → perubahan panel admin langsung tampil.
  const refreshSilently = useCallback(() => {
    void loadData(true)
    void loadKaitan()
  }, [loadData, loadKaitan])
  useRefetchOnFocus(refreshSilently)

  /** Entitas (Komisi/Bidang) yang dikaitkan ke album — untuk badge kartu. */
  const getKaitan = useMemo(() => {
    const komisiMap = new Map(komisiList.map(k => [k.id, { nama: k.nama, icon: k.icon }]))
    const bidangMap = new Map(bidangList.map(b => [b.id, { nama: b.nama, icon: b.icon }]))
    return (album: GaleriAlbum): { type: 'komisi' | 'bidang'; nama: string; icon?: string | null } | null => {
      if (album.komisi_id) {
        const k = komisiMap.get(album.komisi_id)
        if (k) return { type: 'komisi', ...k }
      }
      if (album.bidang_id) {
        const b = bidangMap.get(album.bidang_id)
        if (b) return { type: 'bidang', ...b }
      }
      return null
    }
  }, [komisiList, bidangList])

  return (
    <PublicLayout>
      {/* ── Small Hero ── */}
      <section className="relative bg-ink-950 overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950/60 via-ink-950/40 to-ink-950" />
          <div className="absolute inset-0" style={{
            background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(202,145,24,0.07) 0%, transparent 68%)',
          }} />
        </div>
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: 'radial-gradient(circle, rgba(237,188,34,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }} />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12 text-center">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}
            className="flex items-center justify-center gap-4 mb-6"
          >
            <span className="h-px w-8 bg-gold-500/50" />
            <span className="font-sans text-gold-400 text-[10px] font-bold tracking-[0.38em] uppercase">
              Galeri Jemaat
            </span>
            <span className="h-px w-8 bg-gold-500/50" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            <nav className="flex items-center gap-2 text-sm font-sans mb-5">
              <Link to="/" className="text-white/50 hover:text-gold-400 transition-colors">Beranda</Link>
              <span className="text-white/30">›</span>
              <span className="text-gold-400 font-medium">Galeri</span>
            </nav>
            <Link to="/" className="inline-flex items-center gap-2 font-sans text-sm font-medium text-white/50 hover:text-gold-400 transition-colors">
              <ArrowLeft size={15} /> Kembali ke Beranda
            </Link>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.15, ease }}
            className="font-display font-bold text-white leading-[1.08] tracking-[-0.01em] mb-5"
            style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}
          >
            Momen <em className="italic gold-shimmer not-italic">Bersama Kami</em>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3, ease }}
            className="font-sans text-white/50 text-sm md:text-base max-w-lg mx-auto leading-relaxed"
          >
            Mengabadikan kebersamaan, sukacita, dan pelayanan di Gereja DSCM Batu.
          </motion.p>
        </div>
      </section>

      {/* ── Content ── */}
      <div className="max-w-7xl mx-auto px-6 sm:px-12 -mt-8 relative z-20 pb-16">
        {/* Loading */}
        {loading && (
          <GridPageSkeleton count={6} />
        )}

        {/* Empty */}
        {!loading && albums.length === 0 && (
          <div className="bg-white border border-ivory-200 rounded-2xl p-14 text-center">
            <p className="text-6xl mb-5">🖼️</p>
            <p className="text-ink-950 font-bold text-2xl">Belum ada album galeri</p>
            <p className="text-ink-400 mt-3 text-lg">
              Foto kegiatan gereja akan tampil di sini setelah diterbitkan oleh pengurus.
            </p>
          </div>
        )}

        {/* Album grid */}
        {!loading && albums.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {albums.map((album, i) => (
              <AlbumCard key={album.id} album={album} index={i} kaitan={getKaitan(album)} />
            ))}
          </div>
        )}
      </div>

      <ExploreNav />
    </PublicLayout>
  )
}
