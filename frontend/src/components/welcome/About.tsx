import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import FadeUp from './FadeUp'
import Label from './Label'

/**
 * Section "Tentang Kami" di landing page.
 *
 * Revisi klien (2026-10-16): landing TIDAK lagi menampilkan preview kartu
 * pengurus — cukup paragraf pengantar + tombol "Lihat Semua Staff" (revisi 2026-10-28; dulu "Pengurus") ke
 * halaman daftar lengkap (PengurusPage), tempat kartu & modal profil berada.
 */
export default function About() {
  // Paragraf singkat (maks. 2–3 kalimat) — copy statis di source code (bukan dikelola CMS)
  const paragrafSingkat =
    'Gereja DSCM Batu adalah persekutuan orang-orang percaya yang rindu mengalami kehadiran Tuhan Yesus Kristus dalam kehidupan sehari-hari, keluarga, dan pekerjaan. Kami melayani jemaat dengan kasih dan membangun komunitas yang bertumbuh dalam Kristus.'

  return (
    <section id="tentang" className="py-16 md:py-20 bg-white scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        {/* ═══════════════════════════════════════════════════════════════════
            PENGANTAR SINGKAT
        ════════════════════════════════════════════════════════════════════ */}
        <FadeUp className="max-w-3xl mx-auto text-center mb-10 md:mb-12">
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
            TIM PELAYANAN — tautan ke halaman daftar lengkap
        ════════════════════════════════════════════════════════════════════ */}
        <FadeUp className="text-center">
          <div className="flex items-center justify-center gap-4 sm:gap-6 mb-7">
            <span className="h-px w-8 sm:w-14 md:w-24 bg-gradient-to-r from-transparent to-ivory-300" />
            <span className="font-sans text-ink-400 text-[10px] font-bold tracking-[0.22em] sm:tracking-[0.3em] uppercase text-center whitespace-nowrap">
              Siapa yang Melayani Anda
            </span>
            <span className="h-px w-8 sm:w-14 md:w-24 bg-gradient-to-l from-transparent to-ivory-300" />
          </div>
          <Link
            to="/pengurus"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-br from-gold-600 to-gold-700 text-white font-sans text-sm font-semibold
                       shadow-[0_2px_14px_rgba(202,145,24,0.35)] hover:shadow-[0_6px_22px_rgba(202,145,24,0.45)]
                       hover:-translate-y-0.5 transition-all duration-300 group"
          >
            Lihat Semua Staff
            <ChevronRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </FadeUp>
      </div>
    </section>
  )
}
