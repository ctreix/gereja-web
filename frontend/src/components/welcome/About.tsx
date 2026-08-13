import { useEffect, useState } from 'react'
import { AlertTriangle, ChevronRight, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import FadeUp from './FadeUp'
import Label from './Label'
import PengurusCard from '@/components/PengurusCard'
import PengurusModal from '@/components/PengurusModal'
import api from '@/lib/api'
import type { Pengurus } from '@/types'

/** Jumlah pengurus yang ditampilkan sebagai preview di landing page. */
const PREVIEW_COUNT = 4

export default function About() {
  const [pelayan, setPelayan] = useState<Pengurus[]>([])
  const [loadingOrg, setLoadingOrg] = useState(true)
  const [errorOrg, setErrorOrg] = useState('')
  const [selected, setSelected] = useState<Pengurus | null>(null)

  useEffect(() => {
    // Endpoint publik /pengurus — konsisten dengan halaman daftar lengkap
    // (seluruh pengurus status publish, terurut sesuai nomor urut)
    api.get<Pengurus[]>('/pengurus')
      .then(res => setPelayan(res.data))
      .catch(() => setErrorOrg('Gagal memuat data pelayan.'))
      .finally(() => setLoadingOrg(false))
  }, [])

  // Urutkan (urutan asc, lalu nama a-z), lalu ambil preview
  // Nama dibuat null-safe agar data lama yang tidak punya nama tidak crash.
  const semuaPelayan: Pengurus[] = [...pelayan]
    .sort((a, b) => (a.urutan ?? 99) - (b.urutan ?? 99) || (a.nama ?? '').localeCompare(b.nama ?? ''))

  // Landing hanya menampilkan beberapa pengurus sebagai preview
  const previewPelayan = semuaPelayan.slice(0, PREVIEW_COUNT)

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
            TIM PELAYANAN — PREVIEW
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
            {previewPelayan.length === 0 ? (
              <div className="text-center py-12">
                <Users size={44} className="mx-auto mb-4 text-ink-300" />
                <p className="font-display font-bold text-ink-950 text-xl mb-2">Belum ada data pelayan</p>
                <p className="font-sans text-ink-400 text-sm">Informasi tim pelayanan akan ditambahkan oleh pengurus gereja.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
                  {previewPelayan.map((p, i) => (
                    <PengurusCard key={p.id} pengurus={p} onOpen={setSelected} delay={i * 0.05} />
                  ))}
                </div>

                {/* Lihat Semua Pengurus */}
                <div className="text-center mt-12">
                  <Link
                    to="/pengurus"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-br from-gold-600 to-gold-700 text-white font-sans text-sm font-semibold
                               shadow-[0_2px_14px_rgba(202,145,24,0.35)] hover:shadow-[0_6px_22px_rgba(202,145,24,0.45)]
                               hover:-translate-y-0.5 transition-all duration-300 group"
                  >
                    Lihat Semua Pengurus
                    <ChevronRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                  </Link>
                  <p className="font-sans text-ink-400 text-xs mt-3">
                    {semuaPelayan.length} pengurus aktif melayani di gereja kami
                  </p>
                </div>
              </>
            )}
          </FadeUp>
        )}
      </div>

      {/* Modal profil pengurus (dipakai preview & halaman daftar) */}
      <PengurusModal pengurus={selected} onClose={() => setSelected(null)} />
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
