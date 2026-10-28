import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import { CalendarDays, MapPin, X } from 'lucide-react'
import OrnamenLatar from '@/components/OrnamenLatar'
import { getImageUrl, formatTanggalLahir, namaLengkap, namaPanggilan } from '@/lib/utils'
import type { Pengurus } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

// Biodata muncul berurutan (badge → nama → biodata → deskripsi)
const biodataVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.3 } },
}
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
}

/**
 * Profil pengurus — TAMPILAN SATU LAYAR PENUH berlatar hitam (revisi klien
 * 2026-10-16; sebelumnya pop-up kecil). Dipakai di halaman daftar pengurus
 * (PengurusPage.tsx).
 *
 * Menampilkan biodata lengkap sesuai requirement klien: nama singkat (panggilan),
 * nama lengkap, tempat & tanggal lahir, role/jabatan, dan deskripsi.
 * Foto tampil utuh (object-contain) setinggi layar; di layar lebar biodata di
 * samping foto, di HP di bawahnya (halaman bisa di-scroll).
 * Tutup: tombol ✕, tombol Escape, atau klik area kosong.
 *
 * Revisi 2026-10-19: latar diberi ornamen emas (salib, lingkaran, kilau) dan
 * transisi buka/tutup yang lebih halus (foto meluncur masuk, biodata muncul
 * berurutan, fade-out saat ditutup).
 */
export default function PengurusModal({
  pengurus,
  onClose,
}: {
  pengurus: Pengurus | null
  onClose: () => void
}) {
  // Tutup dengan tombol Escape + kunci scroll body saat tampilan terbuka
  useEffect(() => {
    if (!pengurus) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [pengurus, onClose])

  // Portal ke <body>: <main> di PublicLayout memakai `relative z-10` (stacking
  // context) — tanpa portal, z-[60] kalah dari navbar (z-50) sehingga navbar
  // tetap terlihat di atas tampilan layar penuh.
  // AnimatePresence selalu dirender (bukan return null) agar animasi tutup jalan.
  return createPortal(
    <AnimatePresence>
      {pengurus && <Profil key={pengurus.id} p={pengurus} onClose={onClose} />}
    </AnimatePresence>,
    document.body,
  )
}

function Profil({ p, onClose }: { p: Pengurus; onClose: () => void }) {
  const singkat = namaPanggilan(p)
  const lengkap = namaLengkap(p)
  const tanggal = formatTanggalLahir(p.tanggal_lahir)
  const tempat = p.tempat_lahir?.trim() || ''
  const foto = getImageUrl(p.foto)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3, ease } }}
      transition={{ duration: 0.45, ease }}
      className="fixed inset-0 z-[60] bg-black"
      role="dialog"
      aria-modal="true"
      aria-label={`Profil ${lengkap}`}
    >
      {/* Ornamen latar — diam (tidak ikut scroll); salib di sisi kanan */}
      <OrnamenLatar salib="absolute right-[-6%] sm:right-[4%] top-1/2 -translate-y-1/2 h-[min(78vh,620px)] opacity-90" />

      <div className="absolute inset-0 overflow-y-auto" onClick={onClose}>
        <div className="min-h-full flex items-center justify-center px-5 py-16 sm:px-10 lg:py-10">
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl flex flex-col lg:flex-row items-center gap-8 lg:gap-14"
          >
            {/* Foto — utuh (object-contain), setinggi layar di desktop */}
            <motion.div
              initial={{ opacity: 0, x: -36, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.1, ease }}
              className="shrink-0 w-full lg:w-auto flex justify-center"
            >
              {foto ? (
                <img
                  src={foto}
                  alt={lengkap}
                  className="w-auto h-auto max-w-full max-h-[70vh] lg:max-h-[86vh] object-contain rounded-2xl ring-1 ring-gold-500/25 shadow-[0_20px_60px_rgba(202,145,24,0.12)]"
                />
              ) : (
                <div className="aspect-[3/4] w-full max-w-sm rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <span className="font-display font-bold text-white/30 text-9xl">{singkat.charAt(0)}</span>
                </div>
              )}
            </motion.div>

            {/* Biodata — muncul berurutan */}
            <motion.div
              variants={biodataVariants}
              initial="hidden"
              animate="show"
              className="w-full max-w-xl text-center lg:text-left"
            >
              {p.jabatan && (
                <motion.span variants={itemVariants} className="inline-block px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.14em] bg-gold-600 text-white mb-5">
                  {p.jabatan}
                </motion.span>
              )}
              <motion.h3 variants={itemVariants} className="font-display font-bold text-white leading-tight mb-1" style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)' }}>
                {singkat}
              </motion.h3>
              {lengkap !== singkat && (
                <motion.p variants={itemVariants} className="font-sans text-white/60 text-base mb-6">{lengkap}</motion.p>
              )}
              <motion.span variants={itemVariants} className="block mx-auto lg:mx-0 w-10 h-0.5 bg-gold-600 my-5" />

              {/* Biodata — tempat & tanggal lahir */}
              {(tempat || tanggal) && (
                <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-6 text-left">
                  {tempat && (
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                      <MapPin size={16} className="text-gold-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/40">Tempat Lahir</p>
                        <p className="font-sans text-white text-sm font-semibold truncate">{tempat}</p>
                      </div>
                    </div>
                  )}
                  {tanggal && (
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                      <CalendarDays size={16} className="text-gold-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/40">Tanggal Lahir</p>
                        <p className="font-sans text-white text-sm font-semibold truncate">{tanggal}</p>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {p.deskripsi ? (
                <motion.p variants={itemVariants} className="font-sans text-white/70 text-base leading-[1.85] mt-4 whitespace-pre-line">{p.deskripsi}</motion.p>
              ) : (
                <motion.p variants={itemVariants} className="font-sans text-white/40 text-sm leading-relaxed mt-4">
                  Belum ada deskripsi untuk pelayan ini.
                </motion.p>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      <motion.button
        initial={{ opacity: 0, rotate: -90, scale: 0.8 }}
        animate={{ opacity: 1, rotate: 0, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2, ease }}
        onClick={onClose}
        aria-label="Tutup profil"
        autoFocus
        className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 w-11 h-11 rounded-full bg-white/10 border border-white/15 text-white flex items-center justify-center hover:bg-gold-600 hover:border-gold-600 transition-colors duration-200"
      >
        <X size={20} />
      </motion.button>
    </motion.div>
  )
}
