import { useState } from 'react'

interface ChurchLogoProps {
  /** Ukuran kotak wrapper (class Tailwind, mis. "w-10 h-10") */
  className?: string
  /** Ukuran fallback cross SVG (px) bila file logo.png tidak ditemukan */
  size?: number
}

/**
 * Logo Gereja DSCM — SATU-SATUNYA sumber marka.
 *
 * Branding statis: gambar diambil dari `/assets/logo.png`
 * (file `frontend/public/assets/logo.png`). Karena dipakai lewat path
 * statis, admin bisa mengganti logo di server (File Manager → timpa
 * `assets/logo.png`) TANPA menyentuh source code / rebuild.
 *
 * Gambar logo diisi PENUH ke dalam kotak (class Tailwind ukuran w dan h
 * di prop `className`) — TANPA kotak/background (logo tampil langsung,
 * memanfaatkan transparansi PNG). Prop `size` hanya dipakai fallback
 * cross SVG bila gambar hilang.
 *
 * Fallback cross SVG dipakai otomatis bila file logo.png tidak ditemukan
 * (mis. sebelum deploy pertama).
 */
export default function ChurchLogo({
  className = '',
  size = 14,
}: ChurchLogoProps) {
  const [missing, setMissing] = useState(false)

  return (
    <span
      aria-hidden="true"
      className={`relative flex items-center justify-center shrink-0 overflow-hidden ${className}`}
    >
      {missing ? (
        <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
          <path d="M9 1v16M1 9h16" stroke="white" strokeWidth={2.2} strokeLinecap="round" />
        </svg>
      ) : (
        /* Isi seluruh kotak (class ukuran w dan h dari prop className) —
           prop `size` hanya jadi ukuran fallback. object-contain menjaga
           rasio gambar; overflow-hidden memotong tepi bila perlu. */
        <img
          src="/assets/logo.png"
          alt=""
          width={size}
          height={size}
          className="block w-full h-full object-contain"
          onError={() => setMissing(true)}
        />
      )}
    </span>
  )
}
