import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CalendarDays, MapPin, X } from 'lucide-react'
import { getImageUrl, formatTanggalLahir, namaLengkap, namaPanggilan } from '@/lib/utils'
import type { Pengurus } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

/**
 * Modal profil pengurus — dipakai di landing (About.tsx) dan halaman daftar
 * pengurus lengkap (PengurusPage.tsx).
 *
 * Menampilkan biodata lengkap sesuai requirement klien: nama singkat (panggilan),
 * nama lengkap, tempat & tanggal lahir, role/jabatan, dan deskripsi.
 */
export default function PengurusModal({
  pengurus,
  onClose,
}: {
  pengurus: Pengurus | null
  onClose: () => void
}) {
  // Tutup dengan tombol Escape + kunci scroll body saat modal terbuka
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

  const p = pengurus
  if (!p) return null

  const singkat = namaPanggilan(p)
  const lengkap = namaLengkap(p)
  const tanggal = formatTanggalLahir(p.tanggal_lahir)
  const tempat = p.tempat_lahir?.trim() || ''

  // Portal ke <body>: <main> di PublicLayout memakai `relative z-10` (stacking
  // context) — tanpa portal, z-[60] modal kalah dari navbar (z-50) sehingga
  // bagian atas modal tertutup navbar & navbar tidak ikut tergelapkan.
  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25, ease }}
        className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        onClick={onClose}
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
          aria-label={`Profil ${lengkap}`}
          className="relative bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-md sm:max-w-2xl max-h-[90vh] overflow-y-auto sm:overflow-hidden flex flex-col sm:flex-row"
        >
          <button
            onClick={onClose}
            aria-label="Tutup profil"
            autoFocus
            className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-ink-950/45 border border-white/20 backdrop-blur-sm text-white flex items-center justify-center hover:bg-ink-950/65 transition-colors duration-200"
          >
            <X size={16} />
          </button>

          {/* Foto — rasio 3:4 sama dengan spesifikasi upload (imageSpecs.pengurus)
              & PengurusCard, agar foto portrait tampil utuh (tidak terpotong). */}
          <div className="relative shrink-0 aspect-[3/4] sm:w-[42%] sm:self-start bg-gradient-to-br from-ivory-100 to-ivory-200">
            {getImageUrl(p.foto) ? (
              <img
                src={getImageUrl(p.foto)!}
                alt={lengkap}
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-display font-bold text-ink-300/80 text-8xl">
                  {singkat.charAt(0)}
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-6 right-6">
              <span className="inline-block px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.14em] bg-gold-600/90 text-white backdrop-blur-sm">
                {p.jabatan}
              </span>
            </div>
          </div>

          {/* Isi — di layar lebar kolom ini yang scroll bila deskripsi panjang */}
          <div className="p-7 sm:pt-14 min-w-0 flex-1 sm:overflow-y-auto">
            <h3 className="font-display font-bold text-ink-950 text-2xl leading-tight mb-0.5">
              {singkat}
            </h3>
            {lengkap !== singkat && (
              <p className="font-sans text-ink-500 text-sm mb-4">{lengkap}</p>
            )}

            {/* Biodata — tempat & tanggal lahir */}
            {(tempat || tanggal) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                {tempat && (
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-ivory-50 border border-ivory-200">
                    <MapPin size={14} className="text-gold-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-ink-400">Tempat Lahir</p>
                      <p className="font-sans text-ink-700 text-sm font-semibold truncate">{tempat}</p>
                    </div>
                  </div>
                )}
                {tanggal && (
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-ivory-50 border border-ivory-200">
                    <CalendarDays size={14} className="text-gold-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-ink-400">Tanggal Lahir</p>
                      <p className="font-sans text-ink-700 text-sm font-semibold truncate">{tanggal}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {p.deskripsi ? (
              <p className="font-sans text-ink-500 text-[0.95rem] leading-[1.85]">{p.deskripsi}</p>
            ) : (
              <p className="font-sans text-ink-400 text-[0.9rem] leading-relaxed">
                Belum ada deskripsi untuk pelayan ini.
              </p>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  )
}
