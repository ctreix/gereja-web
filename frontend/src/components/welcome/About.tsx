import { useEffect, useState } from 'react'
import { AlertTriangle, Eye, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import FadeUp from './FadeUp'
import Label from './Label'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'
import type { Organisasi, Pengurus } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const ROLE_BADGE_COLORS: Record<string, string> = {
  gembala_sidang: 'bg-gold-600 text-white',
  majelis: 'bg-ivory-200 text-ink-700',
}

export default function About() {
  const [organisasi, setOrganisasi] = useState<Organisasi | null>(null)
  const [loadingOrg, setLoadingOrg] = useState(true)
  const [errorOrg, setErrorOrg] = useState('')
  const [selected, setSelected] = useState<Pengurus | null>(null)

  useEffect(() => {
    api.get<Organisasi>('/organisasi')
      .then(res => setOrganisasi(res.data))
      .catch(() => setErrorOrg('Gagal memuat data organisasi.'))
      .finally(() => setLoadingOrg(false))
  }, [])

  // Tutup modal dengan tombol Escape + kunci scroll body saat modal terbuka
  useEffect(() => {
    if (!selected) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null)
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [selected])

  // Gabung semua pengurus ke satu array flat (hanya yang publish)
  const semuaPelayan: Pengurus[] = organisasi
    ? [...organisasi.gembala_sidang, ...organisasi.majelis]
        .filter(p => p.status === 'publish')
        .sort((a, b) => (a.urutan ?? 99) - (b.urutan ?? 99) || a.nama.localeCompare(b.nama))
    : []

  // Paragraf singkat (maks. 2–3 kalimat) — copy statis di source code (bukan dikelola CMS)
  const paragrafSingkat =
    'Gereja DSCM Batu adalah persekutuan orang-orang percaya yang rindu mengalami kehadiran Tuhan Yesus Kristus dalam kehidupan sehari-hari, keluarga, dan pekerjaan. Kami melayani jemaat dengan kasih dan membangun komunitas yang bertumbuh dalam Kristus.'

  return (
    <section id="tentang" className="py-16 md:py-20 bg-white scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        {/* ═══════════════════════════════════════════════════════════════════
            PENGANTAR SINGKAT
        ════════════════════════════════════════════════════════════════════ */}
        <FadeUp className="max-w-3xl mx-auto text-center mb-14 md:mb-16">
          <Label>Selamat Datang</Label>
          <h2
            className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em] mb-6"
            style={{ fontSize: 'clamp(2.4rem, 5vw, 3.6rem)' }}
          >
            Tentang <em className="italic gold-text not-italic">Kami</em>
          </h2>
          <p className="font-sans text-ink-500 text-[1.02rem] leading-[1.85]">
            {paragrafSingkat}
          </p>
        </FadeUp>

        {/* ═══════════════════════════════════════════════════════════════════
            TIM PELAYANAN
        ════════════════════════════════════════════════════════════════════ */}
        <FadeUp className="mb-10">
          <div className="flex items-center justify-center gap-6">
            <span className="h-px w-14 md:w-24 bg-gradient-to-r from-transparent to-ivory-300" />
            <span className="font-sans text-ink-400 text-[10px] font-bold tracking-[0.3em] uppercase text-center">
              Siapa yang Melayani Anda
            </span>
            <span className="h-px w-14 md:w-24 bg-gradient-to-l from-transparent to-ivory-300" />
          </div>
        </FadeUp>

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
              <div className="text-center py-12">
                <div className="text-5xl mb-4">👥</div>
                <p className="font-display font-bold text-ink-950 text-xl mb-2">Belum ada data pelayan</p>
                <p className="font-sans text-ink-400 text-sm">Informasi tim pelayanan akan ditambahkan oleh pengurus gereja.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
                {semuaPelayan.map((p, i) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.6, delay: i * 0.05, ease }}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelected(p)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setSelected(p)
                      }
                    }}
                    className="group relative bg-white rounded-2xl border border-ivory-200 shadow-sm overflow-hidden cursor-pointer
                               hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgba(18,18,17,0.12)]
                               hover:border-gold-500/50 transition-all duration-300
                               focus-visible:outline-2 focus-visible:outline-gold-600 focus-visible:outline-offset-2"
                  >
                    {/* Foto portrait */}
                    <div className="relative aspect-[3/4] overflow-hidden bg-gradient-to-br from-ivory-100 to-ivory-200">
                      {getImageUrl(p.foto) ? (
                        <img
                          src={getImageUrl(p.foto)!}
                          alt={p.nama}
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.05]"
                          loading="lazy"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="font-display font-bold text-ink-300/80 text-6xl">
                            {p.nama.charAt(0)}
                          </span>
                        </div>
                      )}
                      {/* Gold hairline — muncul saat hover */}
                      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-gold-500/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      {/* Hint ikon profil */}
                      <div className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-ink-950/55 border border-white/20 backdrop-blur-sm flex items-center justify-center text-white opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 transition-all duration-300">
                        <Eye size={15} />
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-5 text-center">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-[0.14em] mb-3 ${
                          ROLE_BADGE_COLORS[p.kategori] || 'bg-ivory-100 text-ink-500'
                        }`}
                      >
                        {p.jabatan}
                      </span>
                      <h3 className="font-display font-bold text-ink-950 text-[1.05rem] leading-snug">
                        {p.nama}
                      </h3>
                      {p.deskripsi && (
                        <p className="font-sans text-ink-400 text-[0.75rem] leading-relaxed line-clamp-1 mt-1">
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

      {/* ═══════════════════════════════════════════════════════════════════
          MODAL PROFIL PELAYAN
      ════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            onClick={() => setSelected(null)}
          >
            <div className="absolute inset-0 bg-ink-950/72 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, y: 26, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 26, scale: 0.95 }}
              transition={{ duration: 0.35, ease }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`Profil ${selected.nama}`}
              className="relative bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-md"
            >
              {/* Foto */}
              <div className="relative aspect-[4/3] bg-gradient-to-br from-ivory-100 to-ivory-200">
                {getImageUrl(selected.foto) ? (
                  <img
                    src={getImageUrl(selected.foto)!}
                    alt={selected.nama}
                    className="absolute inset-0 w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-display font-bold text-ink-300/80 text-8xl">
                      {selected.nama.charAt(0)}
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/65 via-transparent to-transparent" />
                <button
                  onClick={() => setSelected(null)}
                  aria-label="Tutup profil"
                  autoFocus
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/15 border border-white/20 backdrop-blur-sm text-white flex items-center justify-center hover:bg-white/30 transition-colors duration-200"
                >
                  <X size={16} />
                </button>
                <div className="absolute bottom-4 left-6">
                  <span
                    className={`inline-block px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.14em] ${
                      ROLE_BADGE_COLORS[selected.kategori] || 'bg-ivory-100 text-ink-500'
                    }`}
                  >
                    {selected.jabatan}
                  </span>
                </div>
              </div>

              {/* Isi */}
              <div className="p-7">
                <h3 className="font-display font-bold text-ink-950 text-2xl leading-tight mb-3">
                  {selected.nama}
                </h3>
                {selected.deskripsi ? (
                  <p className="font-sans text-ink-500 text-[0.95rem] leading-[1.85]">
                    {selected.deskripsi}
                  </p>
                ) : (
                  <p className="font-sans text-ink-400 text-[0.9rem] leading-relaxed">
                    Belum ada deskripsi untuk pelayan ini.
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

// ─── Skeleton ──────────────────────────────────────────────────────────────

function PelayanSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-ivory-200 overflow-hidden">
          <div className="aspect-[3/4] w-full bg-ivory-200/60 animate-pulse" style={{ animationDuration: '1.8s' }} />
          <div className="p-5 space-y-2.5 text-center">
            <div className="h-4 w-24 bg-ivory-200/60 rounded-full animate-pulse mx-auto" style={{ animationDuration: '1.8s' }} />
            <div className="h-5 w-32 bg-ivory-200/60 rounded-lg animate-pulse mx-auto" style={{ animationDuration: '1.8s' }} />
          </div>
        </div>
      ))}
    </div>
  )
}
