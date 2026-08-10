import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Clock, MapPin, User, Calendar, Users, ChevronRight } from 'lucide-react'
import { DetailPageSkeleton } from '@/components/PageSkeleton'
import ExploreNav from '@/components/ExploreNav'
import SEO from '@/components/SEO'
import PublicLayout from '@/components/PublicLayout'
import api from '@/lib/api'
import { sortJadwalByHariJam } from '@/lib/utils'
import type { JadwalIbadah, JadwalKomisi } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function JadwalDetailPage() {
  const { id } = useParams<{ id: string }>()

  const [item, setItem] = useState<JadwalIbadah | null>(null)
  const [komisiJadwal, setKomisiJadwal] = useState<JadwalKomisi[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    api.get<JadwalIbadah>(`/jadwal/${id}`)
      .then(res => {
        setItem(res.data)
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  // Jadwal komisi — untuk section "Kegiatan Komisi di Hari yang Sama".
  // Dipisah dari fetch detail agar kegagalan di sini tidak merusak halaman detail.
  useEffect(() => {
    if (!id) return
    api.get<JadwalKomisi[]>('/jadwal-komisi')
      .then(res => setKomisiJadwal(res.data))
      .catch(() => { /* opsional — detail tetap tampil */ })
  }, [id])

  // Kegiatan komisi pada hari yang sama dengan ibadah ini
  // (semua ber-hari sama → sortir jam; konsisten dengan halaman /jadwal)
  const sameDayKomisi = item
    ? sortJadwalByHariJam(komisiJadwal.filter(k => k.hari === item.hari))
    : []

  if (loading) {
    return (
      <PublicLayout>
        <SEO title="Memuat..." description="" noIndex />
        <DetailPageSkeleton />
      </PublicLayout>
    )
  }

  if (notFound || !item) {
    return (
      <PublicLayout>
        <SEO title="Jadwal Tidak Ditemukan" description="Jadwal ibadah yang Anda cari tidak tersedia atau telah dihapus." noIndex />
        <div className="min-h-[60vh] flex items-center justify-center px-6">
          <div className="text-center max-w-md">
            <p className="text-6xl mb-5">🔍</p>
            <p className="text-ink-950 font-bold text-2xl mb-2">Jadwal Tidak Ditemukan</p>
            <p className="text-ink-400 text-base mb-8">Jadwal ibadah yang Anda cari tidak tersedia atau telah dihapus.</p>
            <Link to="/jadwal" className="btn-admin btn-admin-primary">
              ← Kembali ke Jadwal
            </Link>
          </div>
        </div>
      </PublicLayout>
    )
  }

  return (
    <PublicLayout>
      <SEO
        title={item.nama_ibadah}
        description={`Jadwal ibadah ${item.nama_ibadah} setiap ${item.hari} pukul ${item.jam_mulai.slice(0, 5)} WIB di ${item.lokasi}.`}
        path={`/jadwal/${item.id}`}
      />
      {/* ── Banner Hero ── */}
      <section className="relative bg-ink-950 overflow-hidden pt-28 pb-16 md:pt-36 md:pb-24">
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

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12">
          {/* Breadcrumb + Back link */}
          <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease }}>
            <nav className="flex items-center gap-2 text-sm font-sans mb-5">
              <Link to="/" className="text-white/50 hover:text-gold-400 transition-colors">Beranda</Link>
              <span className="text-white/30">›</span>
              <Link to="/jadwal" className="text-white/50 hover:text-gold-400 transition-colors">Jadwal</Link>
              <span className="text-white/30">›</span>
              <span className="text-gold-400 font-medium truncate max-w-[200px]">{item.nama_ibadah}</span>
            </nav>
            <Link to="/" className="inline-flex items-center gap-2 font-sans text-sm font-medium text-white/50 hover:text-gold-400 transition-colors">
              <ArrowLeft size={15} /> Kembali ke Beranda
            </Link>
          </motion.div>

          <div className="max-w-3xl mt-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease }}
              className="flex items-center gap-3 mb-5"
            >
              <span className="h-px w-6 bg-gold-500/50" />
              <span className="font-sans text-gold-400 text-[10px] font-bold tracking-[0.38em] uppercase">
                Jadwal Ibadah
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.15, ease }}
              className="font-display font-bold text-white leading-[1.08] tracking-[-0.01em]"
              style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.5rem)' }}
            >
              {item.nama_ibadah}
            </motion.h1>
          </div>
        </div>
      </section>

      {/* ── Content ── */}
      <div className="max-w-7xl mx-auto px-6 sm:px-12 -mt-6 relative z-20 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease }}
          className="bg-white border border-ivory-200 rounded-3xl p-8 md:p-10"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-ivory-50 border border-ivory-200 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gold-50 flex items-center justify-center text-gold-600 shrink-0">
                <Calendar size={22} />
              </div>
              <div>
                <p className="font-sans text-ink-400 text-xs font-bold uppercase tracking-[0.12em] mb-1">Hari</p>
                <p className="font-display font-bold text-ink-950 text-xl">{item.hari}</p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-ivory-50 border border-ivory-200 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gold-50 flex items-center justify-center text-gold-600 shrink-0">
                <Clock size={22} />
              </div>
              <div>
                <p className="font-sans text-ink-400 text-xs font-bold uppercase tracking-[0.12em] mb-1">Jam Mulai</p>
                <p className="font-display font-bold text-ink-950 text-xl">{item.jam_mulai.slice(0, 5)} WIB</p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-ivory-50 border border-ivory-200 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gold-50 flex items-center justify-center text-gold-600 shrink-0">
                <User size={22} />
              </div>
              <div>
                <p className="font-sans text-ink-400 text-xs font-bold uppercase tracking-[0.12em] mb-1">Pendeta</p>
                <p className="font-display font-bold text-ink-950 text-xl">{item.pendeta}</p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-ivory-50 border border-ivory-200 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gold-50 flex items-center justify-center text-gold-600 shrink-0">
                <MapPin size={22} />
              </div>
              <div>
                <p className="font-sans text-ink-400 text-xs font-bold uppercase tracking-[0.12em] mb-1">Lokasi</p>
                <p className="font-display font-bold text-ink-950 text-xl">{item.lokasi}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Kegiatan Komisi di Hari yang Sama ── */}
        {sameDayKomisi.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease }}
            className="bg-white border border-ivory-200 rounded-3xl p-8 md:p-10 mt-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gold-50 flex items-center justify-center text-gold-600 shrink-0">
                <Users size={19} />
              </div>
              <h2 className="font-display font-bold text-ink-950 text-lg">
                Kegiatan Komisi di Hari yang Sama
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-ivory-200 text-ink-500 text-sm font-medium">
                {sameDayKomisi.length}
              </span>
            </div>

            <div className="space-y-3">
              {sameDayKomisi.map(k => (
                <Link key={k.id} to={`/komisi/${k.komisi_id}`} className="block group">
                  <div className="p-5 rounded-2xl bg-ivory-50 border border-ivory-200 hover:border-gold-300 hover:bg-gold-50/40 transition-all duration-300 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gold-50 flex items-center justify-center text-gold-600 shrink-0">
                      <Clock size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-ink-950 leading-snug group-hover:text-gold-700 transition-colors">
                        {k.nama_kegiatan}
                      </p>
                      <p className="font-sans text-ink-500 text-sm mt-1">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-ink-700">
                          {k.komisi?.icon ? `${k.komisi.icon} ` : ''}{k.komisi?.nama ?? 'Komisi'}
                        </span>
                        {' • '}{k.jam_mulai.slice(0, 5)} WIB{k.lokasi ? ` • ${k.lokasi}` : ''}
                      </p>
                    </div>
                    <ChevronRight size={16} className="text-ink-300 group-hover:text-gold-600 shrink-0 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      <ExploreNav />
    </PublicLayout>
  )
}
