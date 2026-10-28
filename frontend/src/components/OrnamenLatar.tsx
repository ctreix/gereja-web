import { useId } from 'react'

/**
 * OrnamenLatar — hiasan latar gelap bernuansa emas (revisi klien 2026-10-19:
 * latar hitam terasa polos → diberi salib besar sebagai watermark, sesuai
 * contoh dari gereja). Dipakai area foto Dokumentasi Kegiatan (FotoKegiatan)
 * & detail album Galeri agar seragam.
 *
 * Isi (revisi lanjutan mengikuti contoh desain dari gereja): gradasi hangat
 * amber-keemasan bertekstur grain, salib emas transparan di tengah atas,
 * lengkungan tebal krem-keemasan di pojok kanan atas & kiri bawah, dan
 * (opsional) siku emas di keempat sudut.
 *
 * Dirender sebagai lapisan `absolute inset-0` + overflow-hidden sendiri, jadi
 * induknya cukup `relative` (tidak perlu overflow-hidden — FotoKegiatan
 * merender lightbox di dalam kotaknya). Konten induk perlu `relative` agar
 * berada di atas lapisan ini.
 */
export default function OrnamenLatar({
  className = '',
  sudut = false,
  salib = true,
  banner,
}: {
  className?: string
  sudut?: boolean
  /** Banner judul halaman (revisi 2026-10-26): lengkungan dijauhkan dari tulisan.
   *  'tengah' = judul di tengah → kanan atas + kiri bawah;
   *  'kiri'   = judul rata kiri → kanan atas + kanan bawah.
   *  Di HP hanya lengkung kanan atas (diperkecil). */
  banner?: 'tengah' | 'kiri'
  /** false = tanpa salib (mis. area yang langsung penuh foto dari atas);
   *  string = className posisi/ukuran salib pengganti bawaan */
  salib?: boolean | string
}) {
  return (
    <div aria-hidden className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {/* Gradasi hangat amber-keemasan */}
      <div className="absolute inset-0" style={{
        background: [
          'radial-gradient(ellipse 55% 60% at 12% 45%, rgba(226,132,30,0.52) 0%, transparent 70%)',
          'radial-gradient(ellipse 50% 55% at 90% 85%, rgba(214,140,28,0.40) 0%, transparent 70%)',
          'radial-gradient(ellipse 50% 40% at 50% 0%, rgba(237,188,34,0.16) 0%, transparent 70%)',
        ].join(','),
      }} />

      {/* Tekstur grain halus */}
      <div className="absolute inset-0 opacity-[0.18] mix-blend-overlay" style={{
        backgroundImage: GRAIN,
        backgroundSize: '160px 160px',
      }} />

      {/* Salib watermark — puncak & lengannya sengaja di area judul (kosong)
          agar terbaca sebagai salib; bagian bawah tertutup foto, seperti contoh */}
      {salib && (
        <Salib className={typeof salib === 'string' ? salib : 'absolute left-1/2 -translate-x-1/2 -top-6 h-[300px] sm:h-[360px]'} />
      )}

      {/* Lengkungan tebal di pojok (seperti contoh) */}
      {banner ? (
        <>
          <Lengkung className="absolute -top-[70px] -right-[70px] w-[140px] h-[140px] sm:-top-[150px] sm:-right-[150px] sm:w-[300px] sm:h-[300px]" />
          <Lengkung className={`hidden sm:block absolute sm:-bottom-[150px] sm:w-[300px] sm:h-[300px] ${banner === 'kiri' ? 'sm:-right-[150px]' : 'sm:-left-[150px]'}`} />
        </>
      ) : (
        <>
          <Lengkung className="absolute -top-[110px] -right-[110px] w-[220px] h-[220px] sm:-top-[150px] sm:-right-[150px] sm:w-[300px] sm:h-[300px]" />
          <Lengkung className="absolute -bottom-[110px] -left-[110px] w-[220px] h-[220px] sm:-bottom-[150px] sm:-left-[150px] sm:w-[300px] sm:h-[300px]" />
        </>
      )}

      {/* Siku emas di keempat sudut */}
      {sudut && (
        <>
          <span className="absolute top-2 left-2 w-4 h-4 sm:top-3 sm:left-3 sm:w-5 sm:h-5 border-t border-l border-gold-500/50 rounded-tl-lg" />
          <span className="absolute top-2 right-2 w-4 h-4 sm:top-3 sm:right-3 sm:w-5 sm:h-5 border-t border-r border-gold-500/50 rounded-tr-lg" />
          <span className="absolute bottom-2 left-2 w-4 h-4 sm:bottom-3 sm:left-3 sm:w-5 sm:h-5 border-b border-l border-gold-500/50 rounded-bl-lg" />
          <span className="absolute bottom-2 right-2 w-4 h-4 sm:bottom-3 sm:right-3 sm:w-5 sm:h-5 border-b border-r border-gold-500/50 rounded-br-lg" />
        </>
      )}
    </div>
  )
}

/** Salib latin tebal: isi emas memudar ke bawah + garis tepi tipis. */
export function Salib({ className }: { className: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 200 280" className={className}>
      <defs>
        <linearGradient id={`${id}-isi`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgb(237,188,34)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="rgb(237,188,34)" stopOpacity="0.03" />
        </linearGradient>
        <linearGradient id={`${id}-tepi`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgb(237,188,34)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="rgb(237,188,34)" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <path
        d="M80 0 H120 V70 H190 V110 H120 V280 H80 V110 H10 V70 H80 Z"
        fill={`url(#${id}-isi)`}
        stroke={`url(#${id}-tepi)`}
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/** Lengkungan konsentris tebal — pusatnya di sudut, jadi tampil seperempat lingkaran. */
function Lengkung({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 400 400" fill="none" className={className}>
      {[195, 160, 125, 90].map((r, i) => (
        <circle key={r} cx="200" cy="200" r={r} stroke="rgb(255,240,205)" strokeOpacity={0.62 - i * 0.08} strokeWidth="9" />
      ))}
    </svg>
  )
}

// Noise SVG (feTurbulence) sebagai tekstur grain — tanpa file gambar tambahan
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` 