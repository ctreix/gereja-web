import { formatRupiah, surplusData } from '@/lib/utils'

/**
 * Badge visual Surplus (hijau ▲) / Defisit (merah ▼) — bukan warna saja.
 * Informasi SEKUNDER: label sentence-case kecil + nominal lebih kecil
 * (font-medium) daripada Pemasukan/Pengeluaran agar hierarki angka jelas
 * (nominal pemasukan/pengeluaran = primer). Dipakai di halaman publik &
 * dashboard admin untuk konsistensi terminologi & typography.
 */
export default function SurplusBadge({
  masuk,
  keluar,
  className = '',
}: {
  masuk: number | string | null | undefined
  keluar: number | string | null | undefined
  className?: string
}) {
  const s = surplusData(masuk, keluar)
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 font-sans ${s.isSurplus ? 'bg-green-50 text-green-700 border border-green-200/70' : 'bg-red-50 text-red-700 border border-red-200/70'} ${className}`}
    >
      <span className="flex items-center gap-1 text-[11px] font-medium leading-none">
        <span aria-hidden className="text-[9px] leading-none">{s.isSurplus ? '▲' : '▼'}</span>
        {s.label}
      </span>
      <span className="font-sans font-medium text-sm tabular-nums leading-none">
        {formatRupiah(Math.abs(s.net))}
      </span>
    </span>
  )
}
