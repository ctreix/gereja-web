/**
 * MoneyInput — input nominal uang yang aman untuk admin.
 *
 * Mengatasi 3 masalah input type="number" bawaan:
 *   1. Nilai berubah ketika mouse wheel diputar saat input terfokus.
 *   2. Spinner bawaan browser (up/down arrows) memicu perubahan accidental.
 *   3. Mengetik ribuan sulit dibaca ("1500000" vs "1.500.000").
 *
 * Kontrak:
 *   - type="text" + inputMode="numeric" (keyboard numerik di mobile).
 *   - Nilai yang ditampilkan diformat ribuan (id-ID) saat mengetik.
 *   - `value`/`onChange` bekerja dengan string DIGIT POLOS (mis. "1500000"),
 *     sehingga parseFloat tetap valid dan tidak ada pembulatan ganda.
 */
import type { ChangeEvent, WheelEvent } from 'react'

interface MoneyInputProps {
  /** Digit polos tanpa pemisah, mis. "1500000" atau 0. */
  value: string | number
  /** Kirim digit polos ke parent, mis. "1500000". */
  onChange: (raw: string) => void
  placeholder?: string
  className?: string
  id?: string
  autoComplete?: string
}

/** "1500000" → "1.500.000" (pengelompokan ribuan gaya id-ID). */
const formatThousands = (raw: string): string => {
  if (!raw) return ''
  return raw.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export default function MoneyInput({
  value,
  onChange,
  placeholder,
  className = '',
  id,
  autoComplete = 'off',
}: MoneyInputProps) {
  const raw = String(value ?? '').replace(/\D/g, '')

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    // Hanya digit yang dipertahankan — pemisah ribuan murni visual.
    onChange(e.target.value.replace(/\D/g, ''))
  }

  // Scroll saat input terfokus tidak boleh mengubah nilai apa pun.
  const handleWheel = (e: WheelEvent<HTMLInputElement>) => {
    e.currentTarget.blur()
  }

  // Blokir karakter non-numerik (e/E/+/-) di level keyboard.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault()
  }

  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete={autoComplete}
      value={formatThousands(raw)}
      onChange={handleChange}
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      className={className}
    />
  )
}
