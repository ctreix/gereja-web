import type { ReactNode, ChangeEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface InputFieldProps {
  id: string
  label: ReactNode
  type?: 'text' | 'email' | 'password' | 'time'
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** Ikon di sisi kiri input (mis. User / Lock) */
  icon?: ReactNode
  autoComplete?: string
  enterKeyHint?: 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send'
  required?: boolean
  autoFocus?: boolean
  /** Nonaktifkan input (mis. saat proses penyimpanan sedang berjalan) */
  disabled?: boolean
  /** Pesan error — menampilkan border merah + teks error di bawah input */
  error?: string
  /**
   * Ukuran input:
   * - `lg` (default): mobile-first, target sentuh 52px + teks 16px (login)
   * - `md`: kompak ala `.input-admin` (tinggi 44px + teks 14px, form admin)
   */
  size?: 'lg' | 'md'
  /** Kelas tambahan yang digabung ke input (mis. lebar, spasi khusus) */
  className?: string
  /** Tampilkan toggle lihat/sembunyikan password (untuk type="password") */
  showPasswordToggle?: boolean
  showPassword?: boolean
  onTogglePassword?: () => void
}

/**
 * InputField — input form (mobile-first).
 *
 * Satu-satunya komponen input teks di aplikasi:
 * - Login admin (LoginPage) & login finance (FinanceGuard) memakai ukuran
 *   `lg`: target sentuh 52px, teks 16px (anti auto-zoom iOS), ikon kiri
 *   opsional, toggle show/hide password.
 * - Form admin (AdminMemberPage, AdminInformasiGerejaPage, halaman Jadwal)
 *   memakai ukuran `md` yang menyamai tampilan `.input-admin` (putih, 44px).
 * - Varian `error` (border + ikon merah, pesan di bawah dengan role="alert")
 *   dan `disabled` tersedia untuk semua pemakaian.
 */
export default function InputField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  icon,
  autoComplete,
  enterKeyHint,
  required,
  autoFocus,
  disabled,
  error,
  size = 'lg',
  className,
  showPasswordToggle = false,
  showPassword = false,
  onTogglePassword,
}: InputFieldProps) {
  const inputType = showPasswordToggle && showPassword ? 'text' : type

  const sizing = size === 'md'
    ? 'h-11 text-sm rounded-xl focus:ring-2'
    : 'h-[52px] text-base rounded-xl focus:ring-4'

  const tone = error
    ? 'bg-red-50/40 border border-red-400 focus:bg-white focus:border-red-500 focus:ring-red-500/15'
    : size === 'md'
      ? 'bg-white border border-ivory-300 focus:bg-white focus:border-gold-500 focus:ring-gold-500/12'
      : 'bg-ivory-50/70 border border-ivory-200 focus:bg-white focus:border-gold-500 focus:ring-gold-500/15'

  return (
    <div>
      <label htmlFor={id} className="block font-sans text-sm font-medium text-ink-700 mb-1.5">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${error ? 'text-red-400' : 'text-ink-300'}`}>
            {icon}
          </span>
        )}
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          required={required}
          autoFocus={autoFocus}
          autoComplete={autoComplete}
          enterKeyHint={enterKeyHint}
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={!!error}
          className={`w-full ${sizing} ${tone} ${icon ? 'pl-11' : 'pl-4'} ${showPasswordToggle ? 'pr-12' : 'pr-4'} font-sans text-ink-900 placeholder:text-ink-300 outline-none transition-all duration-200 ${disabled ? 'opacity-60 cursor-not-allowed' : ''} ${className ?? ''}`}
        />
        {showPasswordToggle && (
          <button
            type="button"
            onClick={onTogglePassword}
            disabled={disabled}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-ink-400 hover:text-ink-700 transition-colors rounded-lg disabled:opacity-60"
            tabIndex={-1}
            aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-red-600 text-xs mt-1.5">{error}</p>
      )}
    </div>
  )
}
