import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ChevronRight, Church, Users, LayoutDashboard, UserCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import SEO from '@/components/SEO'
import ExploreNav from '@/components/ExploreNav'
import PublicLayout from '@/components/PublicLayout'
import { GridPageSkeleton } from '@/components/PageSkeleton'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'
import type { Organisasi, Pengurus, Komisi, Bidang } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const ROLE_BADGE_COLORS: Record<string, string> = {
  gembala_sidang: 'bg-gold-600 text-white',
  majelis: 'bg-ivory-200 text-ink-700',
}

const GRADIENTS = [
  'from-ink-900 to-ink-950',
  'from-ink-800 via-ink-900 to-ink-950',
  'from-ink-900 via-gold-950/15 to-ink-950',
  'from-ink-800 to-ink-950',
  'from-ink-900 via-gold-950/8 to-ink-950',
  'from-ink-850 to-ink-950',
]

const BIDANG_GRADIENTS = [
  'from-emerald-900 to-emerald-950',
  'from-blue-900 to-blue-950',
  'from-purple-900 to-purple-950',
  'from-rose-900 to-rose-950',
  'from-amber-900 to-amber-950',
  'from-cyan-900 to-cyan-950',
]

const KATEGORI_LABEL: Record<string, string> = {
  gembala_sidang: 'Gembala Sidang / Pendeta',
  majelis: 'Majelis',
}

export default function StrukturOrganisasiPage() {
  useEffect(() => {
    document.title = 'Struktur Organisasi - DSCM Batu'
    document.querySelector('meta[name="description"]')?.setAttribute(
      'content',
      'Struktur organisasi Gereja DSCM Batu — informasi tim pelayanan, komisi, dan bidang pelayanan.',
    )
  }, [])

  const [data, setData] = useState<Organisasi | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<Organisasi>('/organisasi')
      .then(res => setData(res.data))
      .catch(() => setError('Gagal memuat data organisasi.'))
      .finally(() => setLoading(false))
  }, [])

  // ─── Helper: flat list of published pelayan ────────────────────────────────
  const semuaPelayan: Pengurus[] = data
    ? [...data.gembala_sidang, ...data.majelis]
        .filter(p => p.status === 'publish')
        .sort((a, b) => (a.urutan ?? 99) - (b.urutan ?? 99) || a.nama.localeCompare(b.nama))
    : []

  const pelayanByKategori = data
    ? {
        gembala_sidang: [...data.gembala_sidang]
          .filter(p => p.status === 'publish')
          .sort((a, b) => (a.urutan ?? 99) - (b.urutan ?? 99)),
        majelis: [...data.majelis]
          .filter(p => p.status === 'publish')
          .sort((a, b) => (a.urutan ?? 99) - (b.urutan ?? 99)),
      }
    : { gembala_sidang: [], majelis: [] }

  const komisiList: Komisi[] = data?.komisi ?? []
  const bidangList: Bidang[] = data?.bidang ?? []

  const hasAnyData = semuaPelayan.length > 0 || komisiList.length > 0 || bidangList.length > 0

  return (
    <PublicLayout>
      <SEO
        title="Struktur Organisasi"
        description="Struktur organisasi Gereja DSCM Batu — informasi tim pelayanan, komisi, dan bidang pelayanan."
        path="/struktur-organisasi"
      />

      {/* ── Hero ── */}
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
              Struktur Organisasi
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
              <span className="text-gold-400 font-medium">Struktur Organisasi</span>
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
            Struktur{' '}
            <em className="italic gold-shimmer not-italic">Organisasi</em>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease }}
            className="font-sans text-white/50 text-sm md:text-base max-w-lg mx-auto leading-relaxed"
          >
            Seluruh struktur pelayanan Gereja DSCM Batu — dari tim pelayanan, komisi, hingga bidang pelayanan.
          </motion.p>
        </div>
      </section>

      {/* ── Content ── */}
      <div className="max-w-7xl mx-auto px-6 sm:px-12 -mt-8 relative z-20 pb-16">
        {loading && <GridPageSkeleton count={6} />}

        {error && !loading && (
          <div className="bg-white border border-ivory-200 rounded-2xl p-14 text-center">
            <p className="text-6xl mb-5">⚠️</p>
            <p className="text-ink-950 font-bold text-2xl">Gagal Memuat Data</p>
            <p className="text-ink-400 mt-3 text-lg">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 btn-admin btn-admin-primary"
            >
              Muat Ulang
            </button>
          </div>
        )}

        {/* ── Empty State (no data at all) ── */}
        {!loading && !error && !hasAnyData && (
          <div className="bg-white border border-ivory-200 rounded-2xl p-14 text-center">
            <p className="text-6xl mb-5">🏛️</p>
            <p className="text-ink-950 font-bold text-2xl">Belum ada data organisasi</p>
            <p className="text-ink-400 mt-3 text-lg max-w-md mx-auto">
              Informasi struktur organisasi akan tampil di sini setelah ditambahkan oleh pengurus gereja.
            </p>
            <Link to="/" className="mt-6 inline-flex items-center gap-2 font-sans text-sm font-semibold text-ink-600 hover:text-gold-700 transition-colors">
              ← Kembali ke Beranda
            </Link>
          </div>
        )}

        {/* ── Data Available ── */}
        {!loading && !error && hasAnyData && (
          <>
            {/* ═══════════════════════════════════════════════════════════════
                SECTION 1: TIM PELAYANAN
            ════════════════════════════════════════════════════════════════ */}
            {semuaPelayan.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease }}
                className="bg-white border border-ivory-200 rounded-3xl p-8 md:p-12 mb-8"
              >
                <div className="flex items-center gap-3 mb-2">
                  <Church size={20} className="text-gold-600" />
                  <h2 className="font-display font-bold text-ink-950 text-2xl md:text-3xl">
                    Tim <em className="italic gold-text not-italic">Pelayanan</em>
                  </h2>
                </div>
                <p className="font-sans text-ink-400 text-sm mb-10 max-w-xl">
                  Para pelayan yang melayani jemaat dalam panggilan dan tanggung jawab masing-masing.
                </p>

                {/* Group by kategori */}
                {pelayanByKategori.gembala_sidang.length > 0 && (
                  <div className="mb-10">
                    <h3 className="font-display font-bold text-ink-950 text-lg mb-5 flex items-center gap-2">
                      <span className="w-1 h-5 bg-gold-600 rounded-full inline-block" />
                      {KATEGORI_LABEL.gembala_sidang}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                      {pelayanByKategori.gembala_sidang.map((p, i) => (
                        <PelayanCard key={p.id} pelayan={p} i={i} />
                      ))}
                    </div>
                  </div>
                )}

                {pelayanByKategori.majelis.length > 0 && (
                  <div>
                    <h3 className="font-display font-bold text-ink-950 text-lg mb-5 flex items-center gap-2">
                      <span className="w-1 h-5 bg-gold-600 rounded-full inline-block" />
                      {KATEGORI_LABEL.majelis}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                      {pelayanByKategori.majelis.map((p, i) => (
                        <PelayanCard key={p.id} pelayan={p} i={i} />
                      ))}
                    </div>
                  </div>
                )}
              </motion.section>
            )}

            {/* ═══════════════════════════════════════════════════════════════
                SECTION 2: KOMISI
            ════════════════════════════════════════════════════════════════ */}
            {komisiList.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.15, ease }}
                className="bg-white border border-ivory-200 rounded-3xl p-8 md:p-12 mb-8"
              >
                <div className="flex items-center gap-3 mb-2">
                  <Users size={20} className="text-gold-600" />
                  <h2 className="font-display font-bold text-ink-950 text-2xl md:text-3xl">
                    Komisi &{' '}
                    <em className="italic gold-text not-italic">Pelayanan</em>
                  </h2>
                </div>
                <p className="font-sans text-ink-400 text-sm mb-10 max-w-xl">
                  Setiap komisi melayani dengan fokus pada kebutuhan rohani dan sosial jemaat.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {komisiList.map((item, i) => {
                    const fotoUrl = getImageUrl(item.foto)
                    return (
                      <Link key={item.id} to={`/komisi/${item.id}`} className="block">
                        <motion.div
                          initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
                          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                          transition={{ duration: 0.6, delay: i * 0.05, ease }}
                          className="relative rounded-2xl overflow-hidden group cursor-pointer bg-ink-950"
                          style={{ aspectRatio: '4/3' }}
                        >
                          {fotoUrl ? (
                            <img
                              src={fotoUrl}
                              alt={item.nama}
                              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                            />
                          ) : (
                            <div className={`absolute inset-0 bg-gradient-to-br ${GRADIENTS[i % GRADIENTS.length]}`} />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent" />

                          <div className="absolute inset-0 flex flex-col justify-end p-6">
                            <div className="text-3xl mb-3">{item.icon || '🤝'}</div>
                            <span className="inline-block w-6 h-0.5 bg-gold-600 mb-3" />
                            <h3 className="font-display text-white font-bold leading-tight mb-1 group-hover:text-gold-300 transition-colors" style={{ fontSize: '1.25rem' }}>
                              {item.nama}
                            </h3>
                            {item.deskripsi && (
                              <p className="font-sans text-white/40 text-[0.7rem] leading-relaxed line-clamp-2">{item.deskripsi}</p>
                            )}
                          </div>
                        </motion.div>
                      </Link>
                    )
                  })}
                </div>

                <div className="text-center mt-8">
                  <Link
                    to="/komisi"
                    className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-ink-600 hover:text-gold-700 transition-colors"
                  >
                    Lihat Semua Komisi <ChevronRight size={14} />
                  </Link>
                </div>
              </motion.section>
            )}

            {/* ═══════════════════════════════════════════════════════════════
                SECTION 3: BIDANG PELAYANAN
            ════════════════════════════════════════════════════════════════ */}
            {bidangList.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3, ease }}
                className="bg-white border border-ivory-200 rounded-3xl p-8 md:p-12"
              >
                <div className="flex items-center gap-3 mb-2">
                  <LayoutDashboard size={20} className="text-gold-600" />
                  <h2 className="font-display font-bold text-ink-950 text-2xl md:text-3xl">
                    Bidang <em className="italic gold-text not-italic">Pelayanan</em>
                  </h2>
                </div>
                <p className="font-sans text-ink-400 text-sm mb-10 max-w-xl">
                  Melayani dengan hati melalui berbagai bidang yang sesuai dengan panggilan dan talenta.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {bidangList.map((item, i) => {
                    const fotoUrl = getImageUrl(item.foto)
                    return (
                      <Link key={item.id} to={`/bidang/${item.id}`} className="block">
                        <motion.div
                          initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
                          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                          transition={{ duration: 0.6, delay: i * 0.05, ease }}
                          className="relative rounded-2xl overflow-hidden group cursor-pointer bg-ink-950"
                          style={{ aspectRatio: '4/3' }}
                        >
                          {fotoUrl ? (
                            <img
                              src={fotoUrl}
                              alt={item.nama}
                              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                            />
                          ) : (
                            <div className={`absolute inset-0 bg-gradient-to-br ${BIDANG_GRADIENTS[i % BIDANG_GRADIENTS.length]}`} />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent" />

                          <div className="absolute inset-0 flex flex-col justify-end p-6">
                            <div className="text-3xl mb-3">{item.icon || '📋'}</div>
                            <span className="inline-block w-6 h-0.5 bg-gold-600 mb-3" />
                            <h3 className="font-display text-white font-bold leading-tight mb-1 group-hover:text-gold-300 transition-colors" style={{ fontSize: '1.25rem' }}>
                              {item.nama}
                            </h3>
                            <div className="flex items-center gap-1.5 text-white/40 text-[0.7rem] font-sans mb-1">
                              <UserCheck size={11} /> Ketua: {item.ketua}
                            </div>
                            {item.anggota && item.anggota.length > 0 && (
                              <p className="font-sans text-white/40 text-[0.65rem]">
                                {item.anggota.length} anggota
                              </p>
                            )}
                          </div>
                        </motion.div>
                      </Link>
                    )
                  })}
                </div>

                <div className="text-center mt-8">
                  <Link
                    to="/bidang"
                    className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-ink-600 hover:text-gold-700 transition-colors"
                  >
                    Lihat Semua Bidang <ChevronRight size={14} />
                  </Link>
                </div>
              </motion.section>
            )}
          </>
        )}
      </div>

      <ExploreNav />
    </PublicLayout>
  )
}

// ─── Pelayan Card ──────────────────────────────────────────────────────────

function PelayanCard({ pelayan: p, i }: { pelayan: Pengurus; i: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: i * 0.03, ease }}
      className="bg-white rounded-xl border border-ivory-200 overflow-hidden shadow-sm hover:shadow-[0_8px_24px_rgba(18,18,17,0.08)] hover:-translate-y-1 transition-all duration-300"
    >
      {/* Foto */}
      <div className="aspect-[1/1] bg-ivory-100 overflow-hidden">
        {getImageUrl(p.foto) ? (
          <img
            src={getImageUrl(p.foto)!}
            alt={p.nama}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="font-display font-bold text-ink-300 text-5xl">
              {p.nama.charAt(0)}
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-5">
        <span
          className={`inline-block px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-[0.12em] mb-2.5 ${
            ROLE_BADGE_COLORS[p.kategori] || 'bg-ivory-100 text-ink-500'
          }`}
        >
          {p.jabatan}
        </span>

        <h3 className="font-display font-bold text-ink-950 text-[1.05rem] leading-snug mb-1">
          {p.nama}
        </h3>

        {p.deskripsi && (
          <p className="font-sans text-ink-400 text-[0.75rem] leading-relaxed line-clamp-2">
            {p.deskripsi}
          </p>
        )}
      </div>
    </motion.div>
  )
}
