import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import ExploreNav from '@/components/ExploreNav'
import PublicLayout from '@/components/PublicLayout'
import PengurusCard from '@/components/PengurusCard'
import PengurusModal from '@/components/PengurusModal'
import { GridPageSkeleton } from '@/components/PageSkeleton'
import { BRAND_SHORT } from '@/config/brand'
import api from '@/lib/api'
import type { Pengurus } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

/** Urutan & label kelompok kategori — konsisten dengan admin. */
const KELOMPOK: { kategori: Pengurus['kategori']; label: string; deskripsi: string }[] = [
  { kategori: 'gembala_sidang', label: 'Gembala Sidang', deskripsi: 'Pemimpin rohani dan penggembala jemaat' },
  { kategori: 'majelis', label: 'Majelis Jemaat', deskripsi: 'Penatalayanan gereja yang melayani bersama gembala' },
  { kategori: 'komisi', label: 'Komisi', deskripsi: 'Pelayanan khusus sesuai panggilan dan talenta' },
]

export default function PengurusPage() {
  useEffect(() => {
    document.title = `Pengurus & Tim Pelayanan - ${BRAND_SHORT}`
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'Daftar lengkap pengurus dan tim pelayanan Gereja DSCM Batu.')
  }, [])

  const [items, setItems] = useState<Pengurus[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Pengurus | null>(null)

  useEffect(() => {
    api.get<Pengurus[]>('/pengurus')
      .then(res => setItems(res.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  // Kelompokkan per kategori, urutkan dalam kelompok (urutan asc, nama a-z)
  // Catatan: endpoint publik /pengurus sudah memfilter status=publish di server.
  const kelompok = KELOMPOK.map(k => ({
    ...k,
    anggota: items
      .filter(p => p.kategori === k.kategori)
      .sort((a, b) => (a.urutan ?? 99) - (b.urutan ?? 99) || a.nama.localeCompare(b.nama)),
  })).filter(k => k.anggota.length > 0)

  return (
    <PublicLayout>
      {/* ── Small Hero ── */}
      <section className="relative bg-ink-950 overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950/60 via-ink-950/40 to-ink-950" />
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(202,145,24,0.07) 0%, transparent 68%)',
            }}
          />
        </div>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(237,188,34,0.04) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="flex items-center justify-center gap-4 mb-6"
          >
            <span className="h-px w-8 bg-gold-500/50" />
            <span className="font-sans text-gold-400 text-[10px] font-bold tracking-[0.38em] uppercase">
              Tim Pelayanan Gereja
            </span>
            <span className="h-px w-8 bg-gold-500/50" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            <nav className="flex items-center gap-2 text-sm font-sans mb-5 justify-center">
              <Link to="/" className="text-white/50 hover:text-gold-400 transition-colors">Beranda</Link>
              <span className="text-white/30">›</span>
              <span className="text-gold-400 font-medium">Pengurus</span>
            </nav>
            <Link to="/" className="inline-flex items-center gap-2 font-sans text-sm font-medium text-white/50 hover:text-gold-400 transition-colors">
              <ArrowLeft size={15} /> Kembali ke Beranda
            </Link>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease }}
            className="font-display font-bold text-white leading-[1.08] tracking-[-0.01em] mb-5"
            style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}
          >
            Pengurus &{' '}
            <em className="italic gold-shimmer not-italic">Tim Pelayanan</em>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease }}
            className="font-sans text-white/50 text-sm md:text-base max-w-lg mx-auto leading-relaxed"
          >
            Mereka yang dipanggil untuk melayani dengan sepenuh hati, hidup, dan talenta bagi jemaat.
          </motion.p>
        </div>
      </section>

      {/* ── Content ── */}
      <div className="max-w-7xl mx-auto px-6 sm:px-12 -mt-8 relative z-20 pb-16">
        {loading && <GridPageSkeleton count={4} />}

        {!loading && kelompok.length === 0 && (
          <div className="bg-white border border-ivory-200 rounded-2xl p-14 text-center">
            <Users size={56} className="mx-auto mb-5 text-ink-200" />
            <p className="text-ink-950 font-bold text-2xl">Belum ada data pengurus</p>
            <p className="text-ink-400 mt-3 text-lg">
              Informasi pengurus dan tim pelayanan akan tampil di sini setelah ditambahkan oleh pengurus gereja.
            </p>
          </div>
        )}

        {!loading && kelompok.length > 0 && (
          <div className="space-y-16">
            {kelompok.map(k => (
              <section key={k.kategori}>
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease }}
                  className="text-center mb-10"
                >
                  <span className="inline-block w-8 h-0.5 bg-gold-600 mb-4" />
                  <h2 className="font-display font-bold text-ink-950 leading-tight" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}>
                    {k.label}
                  </h2>
                  <p className="font-sans text-ink-400 text-sm mt-2">{k.deskripsi}</p>
                </motion.div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
                  {k.anggota.map((p, i) => (
                    <PengurusCard key={p.id} pengurus={p} onOpen={setSelected} delay={i * 0.05} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Modal profil pengurus */}
      <PengurusModal pengurus={selected} onClose={() => setSelected(null)} />

      <ExploreNav />
    </PublicLayout>
  )
}
