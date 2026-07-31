interface ChurchLogoProps {
  /** Ukuran kotak wrapper (class Tailwind, mis. "w-9 h-9") */
  className?: string
  /** Ukuran SVG cross dalam px */
  size?: number
  /** Warna stroke cross */
  stroke?: string
  /** Varian dengan lingkaran dekoratif (dipakai di AppLayout admin) */
  withRing?: boolean
}

/**
 * Logo Gereja DSCM — SATU-SATUNYA sumber marka.
 *
 * Branding statis: ubah di sini, tersebar otomatis ke semua komponen
 * (Hero, Navbar, Footer, Sidebar Admin).
 */
export default function ChurchLogo({
  className = '',
  size = 14,
  stroke = 'white',
  withRing = false,
}: ChurchLogoProps) {
  return (
    <span
      aria-hidden="true"
      className={`flex items-center justify-center shrink-0 ${className}`}
    >
      <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
        <path d="M9 1v16M1 9h16" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
        {withRing && (
          <circle cx="9" cy="9" r="5.5" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" opacity="0.4" />
        )}
      </svg>
    </span>
  )
}
