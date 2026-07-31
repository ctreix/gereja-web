import { useEffect, useState } from 'react'
import { AlertTriangle, Heart, Target, BookOpen, Cross } from 'lucide-react'
import { motion } from 'framer-motion'
import FadeUp from './FadeUp'
import Label from './Label'
import { SkeletonBlock } from './LoadingSkeleton'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'
import type { Organisasi, Pengurus } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

interface AboutProps {
  settings?: {
    tahun_berdiri?: string
    jumlah_jemaat?: string
    jumlah_komisi?: string
    tentang_gereja?: string
    deskripsi_singkat?: string
  } | null
}

const ROLE_BADGE_COLORS: Record<string, string> = {
  gembala_sidang: 'bg-gold-600 text-white',
  majelis: 'bg-ivory-200 text-ink-700',
}

// ─── Nilai-nilai Gereja ─────────────────────────────────────────────────────

const NILAI_LIST = [
  {
    icon: '🙏',
    judul: 'Iman kepada Kristus',
    deskripsi: 'Berpegang teguh pada Alkitab sebagai dasar kebenaran dan tuntunan hidup, serta mengutamakan hubungan pribadi dengan Tuhan Yesus Kristus.',
  },
  {
    icon: '❤️',
    judul: 'Kasih & Persaudaraan',
    deskripsi: 'Mengasihi sesama seperti diri sendiri, membangun persekutuan yang hangat dan saling mendukung dalam suka maupun duka.',
  },
  {
    icon: '📖',
    judul: 'Firman & Pertumbuhan',
    deskripsi: 'Berkomitmen untuk terus bertumbuh dalam pengenalan akan firman Tuhan melalui pengajaran, perenungan, dan penerapan dalam kehidupan sehari-hari.',
  },
  {
    icon: '🌍',
    judul: 'Dampak & Pelayanan',
    deskripsi: 'Menjadi berkat bagi Kota Batu dan sekitarnya melalui pelayanan yang relevan, menjangkau setiap generasi dengan kasih Kristus.',
  },
]

export default function About({ settings }: AboutProps) {
  const [organisasi, setOrganisasi] = useState<Organisasi | null>(null)
  const [loadingOrg, setLoadingOrg] = useState(true)
  const [errorOrg, setErrorOrg] = useState('')

  useEffect(() => {
    api.get<Organisasi>('/organisasi')
      .then(res => setOrganisasi(res.data))
      .catch(() => setErrorOrg('Gagal memuat data organisasi.'))
      .finally(() => setLoadingOrg(false))
  }, [])

  // Gabung semua pengurus ke satu array flat
  const semuaPelayan: Pengurus[] = organisasi
    ? [...organisasi.gembala_sidang, ...organisasi.majelis]
        .filter(p => p.status === 'publish')
        .sort((a, b) => (a.urutan ?? 99) - (b.urutan ?? 99) || a.nama.localeCompare(b.nama))
    : []

  return (
    <section id="tentang" className="pt-30 md:pt-36 pb-12 md:pb-24 bg-white scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        {/* ═══════════════════════════════════════════════════════════════════
            STATS ROW
        ════════════════════════════════════════════════════════════════════ */}
        <FadeUp className="mb-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0 bg-ivory-200 rounded-3xl overflow-hidden">
            {[
              { num: settings?.tahun_berdiri || '1998', label: 'Tahun Berdiri' },
              { num: `${new Date().getFullYear() - parseInt(settings?.tahun_berdiri || '1998')}+`, label: 'Tahun Melayani' },
              { num: settings?.jumlah_jemaat || '1.000+', label: 'Jemaat Aktif' },
              { num: settings?.jumlah_komisi || '6', label: 'Komisi Pelayanan' },
            ].map((s, i) => (
              <div key={i} className="bg-white text-center py-10 px-6 border-r border-b border-ivory-200 last:border-r-0">
                <div
                  className="font-display font-bold gold-text leading-none mb-2"
                  style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)' }}
                >
                  {s.num}
                </div>
                <div className="font-sans text-ink-400 text-[10px] tracking-[0.2em] uppercase font-semibold">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </FadeUp>

        {/* ═══════════════════════════════════════════════════════════════════
            1. TENTANG GEREJA
        ════════════════════════════════════════════════════════════════════ */}
        <FadeUp className="mb-20 max-w-4xl mx-auto text-center">
          <Label>Tentang Gereja DSCM Batu</Label>
          <h2
            className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em] mb-6"
            style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)' }}
          >
            Komunitas yang Berakar pada{' '}
            <em className="italic gold-text not-italic">Kasih &amp; Kebenaran</em>
          </h2>
          <div className="prose prose-ink max-w-none">
            <p className="font-sans text-ink-500 text-[1rem] leading-[1.8] mb-4">
              {settings?.tentang_gereja || (
                'Gereja DSCM Batu adalah persekutuan orang-orang percaya yang rindu ' +
                'mengalami kehadiran Tuhan Yesus Kristus secara nyata dalam kehidupan ' +
                'sehari-hari, keluarga, dan pekerjaan.'
              )}
            </p>
            <p className="font-sans text-ink-500 text-[0.95rem] leading-[1.8]">
              {settings?.deskripsi_singkat || (
                'Selama lebih dari dua dekade, kami setia mendampingi pertumbuhan rohani ' +
                'setiap individu dan keluarga — dari generasi anak-anak hingga para lansia. ' +
                'Kami percaya bahwa setiap pribadi memiliki tempat dan panggilan dalam ' +
                'kerajaan Allah.'
              )}
            </p>
          </div>
        </FadeUp>

        {/* ═══════════════════════════════════════════════════════════════════
            2. VISI
        ════════════════════════════════════════════════════════════════════ */}
        <FadeUp className="mb-20">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gold-50 border border-gold-200 flex items-center justify-center shrink-0">
                <Target size={22} className="text-gold-700" />
              </div>
              <div>
                <Label>Visi</Label>
                <h3
                  className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em]"
                  style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}
                >
                  Visi{' '}
                  <em className="italic gold-text not-italic">Gereja</em>
                </h3>
              </div>
            </div>

            <blockquote className="relative pl-8 border-l-2 border-gold-400 py-2">
              <p className="font-sans text-ink-600 text-[1.05rem] leading-[1.8] italic font-medium">
                &ldquo;Terwujudnya jemaat yang dewasa secara rohani, saling mengasihi,
                dan menjadi terang serta garam bagi Kota Batu melalui kesaksian hidup
                yang berpadanan dengan Injil Kristus.&rdquo;
              </p>
            </blockquote>
          </div>
        </FadeUp>

        {/* ═══════════════════════════════════════════════════════════════════
            3. MISI
        ════════════════════════════════════════════════════════════════════ */}
        <FadeUp className="mb-20">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gold-50 border border-gold-200 flex items-center justify-center shrink-0">
                <BookOpen size={22} className="text-gold-700" />
              </div>
              <div>
                <Label>Misi</Label>
                <h3
                  className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em]"
                  style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}
                >
                  Misi{' '}
                  <em className="italic gold-text not-italic">Pelayanan</em>
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  nomor: '01',
                  misi: 'Membangun jemaat yang bertumbuh dalam pengenalan akan firman Tuhan melalui pembinaan rohani yang sistematis dan berkelanjutan.',
                },
                {
                  nomor: '02',
                  misi: 'Menumbuhkan persekutuan yang saling mengasihi dan mendukung antar sesama anggota jemaat dalam suka dan duka.',
                },
                {
                  nomor: '03',
                  misi: 'Menjangkau jiwa-jiwa baru melalui pemberitaan Injil dan pelayanan yang relevan dengan kebutuhan masyarakat Kota Batu.',
                },
                {
                  nomor: '04',
                  misi: 'Melengkapi setiap anggota jemaat untuk menemukan dan menjalankan panggilan pelayanan sesuai karunia yang diberikan Tuhan.',
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.06, ease }}
                  className="flex gap-4 p-5 rounded-xl bg-ivory-100 border border-ivory-200 hover:bg-white hover:shadow-[0_4px_16px_rgba(18,18,17,0.04)] transition-all duration-300"
                >
                  <span className="font-display font-bold text-gold-500 text-lg leading-none shrink-0 mt-0.5">
                    {item.nomor}
                  </span>
                  <p className="font-sans text-ink-600 text-[0.9rem] leading-[1.7]">
                    {item.misi}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </FadeUp>

        {/* ═══════════════════════════════════════════════════════════════════
            4. NILAI
        ════════════════════════════════════════════════════════════════════ */}
        <FadeUp className="mb-20">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gold-50 border border-gold-200 flex items-center justify-center shrink-0">
                <Heart size={22} className="text-gold-700" />
              </div>
              <div>
                <Label>Nilai</Label>
                <h3
                  className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em]"
                  style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}
                >
                  Nilai-nilai{' '}
                  <em className="italic gold-text not-italic">Kami</em>
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {NILAI_LIST.map((nilai, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.06, ease }}
                  className="flex gap-5 p-6 rounded-2xl bg-white border border-ivory-200 hover:shadow-[0_4px_16px_rgba(18,18,17,0.06)] hover:-translate-y-0.5 transition-all duration-300"
                >
                  <div className="text-3xl leading-none shrink-0 mt-0.5">
                    {nilai.icon}
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-ink-950 text-[1.05rem] mb-2">
                      {nilai.judul}
                    </h4>
                    <p className="font-sans text-ink-400 text-[0.85rem] leading-[1.7]">
                      {nilai.deskripsi}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </FadeUp>

        {/* ═══════════════════════════════════════════════════════════════════
            5. TIM PELAYAN
        ════════════════════════════════════════════════════════════════════ */}
        <FadeUp>
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gold-50 border border-gold-200 flex items-center justify-center shrink-0">
                <Cross size={22} className="text-gold-700" />
              </div>
              <div>
                <Label>Tim Pelayan</Label>
                <h3
                  className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em]"
                  style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}
                >
                  Pelayan{' '}
                  <em className="italic gold-text not-italic">Gereja</em>
                </h3>
              </div>
            </div>
          </div>
        </FadeUp>

        {/* Loading / Error / Grid — Tim Pelayan */}
        {loadingOrg ? (
          <PelayanSkeleton />
        ) : errorOrg ? (
          <FadeUp>
            <div className="p-4 rounded-2xl bg-gold-50/70 border border-gold-200 text-ink-600 text-sm flex items-center gap-3 max-w-xl mx-auto">
              <AlertTriangle size={16} className="text-gold-600 shrink-0" />
              <span>{errorOrg}</span>
            </div>
          </FadeUp>
        ) : (
          <FadeUp>
            {semuaPelayan.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-5xl mb-4">👥</div>
                <p className="font-display font-bold text-ink-950 text-xl mb-2">Belum ada data pelayan</p>
                <p className="font-sans text-ink-400 text-sm">Informasi tim pelayanan akan ditambahkan oleh pengurus gereja.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {semuaPelayan.map((p, i) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: i * 0.04, ease }}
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
                      {/* Role badge */}
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-[0.12em] mb-2.5 ${
                          ROLE_BADGE_COLORS[p.kategori] || 'bg-ivory-100 text-ink-500'
                        }`}
                      >
                        {p.jabatan}
                      </span>

                      {/* Nama */}
                      <h3 className="font-display font-bold text-ink-950 text-[1.05rem] leading-snug mb-1">
                        {p.nama}
                      </h3>

                      {/* Deskripsi singkat */}
                      {p.deskripsi && (
                        <p className="font-sans text-ink-400 text-[0.75rem] leading-relaxed line-clamp-2">
                          {p.deskripsi}
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </FadeUp>
        )}
      </div>
    </section>
  )
}

// ─── Skeleton ──────────────────────────────────────────────────────────────

function PelayanSkeleton() {
  return (
    <FadeUp>
      <div className="text-center mb-10">
        <div className="h-4 w-24 bg-ivory-200/60 rounded animate-pulse mx-auto" style={{ animationDuration: '1.8s' }} />
        <div className="h-8 w-48 bg-ivory-200/60 rounded-lg animate-pulse mx-auto mt-4" style={{ animationDuration: '1.8s' }} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-ivory-200 overflow-hidden">
            <SkeletonBlock className="aspect-[1/1] w-full" />
            <div className="p-5 space-y-2.5">
              <SkeletonBlock className="h-4 w-16 rounded-full" />
              <SkeletonBlock className="h-5 w-28" />
              <SkeletonBlock className="h-3 w-40" />
            </div>
          </div>
        ))}
      </div>
    </FadeUp>
  )
}
