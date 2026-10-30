import { motion } from 'framer-motion'
import { CalendarDays, ChevronRight, Eye } from 'lucide-react'
import { getImageUrl, formatTanggalLahir, namaLengkap, namaPanggilan } from '@/lib/utils'
import type { Pengurus } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

/**
 * Kartu pengurus — dipakai di:
 * 1. Landing page (About.tsx) sebagai preview
 * 2. Halaman daftar pengurus lengkap (PengurusPage.tsx)
 *
 * Menampilkan biodata sesuai requirement klien: nama singkat (panggilan),
 * nama lengkap, tempat & tanggal lahir, serta role/jabatan.
 */
export default function PengurusCard({
  pengurus: p,
  onOpen,
  delay = 0,
}: {
  pengurus: Pengurus
  onOpen: (p: Pengurus) => void
  delay?: number
}) {
  const singkat = namaPanggilan(p)
  const lengkap = namaLengkap(p)
  const ttl = [p.tempat_lahir?.trim(), formatTanggalLahir(p.tanggal_lahir)].filter(Boolean).join(', ')

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay, ease }}
      role="button"
      tabIndex={0}
      onClick={() => onOpen(p)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen(p)
        }
      }}
      aria-label={`Lihat profil ${lengkap}`}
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
            alt={lengkap}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.05]"
            loading="lazy"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="font-display font-bold text-ink-300/80 text-6xl">
              {singkat.charAt(0)}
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
        <span className="inline-block px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-[0.14em] mb-3 bg-gold-50 text-gold-700 border border-gold-200">
          {p.jabatan}
        </span>
        {/* Nama singkat / panggilan — judul utama */}
        <h3 className="font-display font-bold text-ink-950 text-[1.05rem] leading-snug">
          {singkat}
        </h3>
        {/* Nama lengkap — sub judul (sembunyikan bila sama dengan nama singkat) */}
        {lengkap !== singkat && (
          <p className="font-sans text-ink-500 text-[0.75rem] leading-snug mt-0.5">
            {lengkap}
          </p>
        )}
        {/* Tempat & tanggal lahir */}
        <p className="font-sans text-ink-400 text-[0.7rem] leading-relaxed mt-2 flex items-center justify-center gap-1">
          <CalendarDays size={11} className="shrink-0" />
          <span className="truncate">{ttl || '—'}</span>
        </p>
        {/* Revisi klien (2026-10-30): hint "Lihat Detail" saat hover — disamakan dengan kartu Bidang */}
        <div className="hidden sm:flex items-center justify-center gap-1 text-gold-600 text-[10px] font-bold uppercase tracking-[0.15em] mt-3 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-all duration-300">
          Lihat Detail <ChevronRight size={11} />
        </div>
      </div>
    </motion.div>
  )
}
