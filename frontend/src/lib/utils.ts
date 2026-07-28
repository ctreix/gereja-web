/**
 * Format angka ke format Rupiah (IDR).
 * Contoh: 150000000 → "Rp 150.000.000"
 */
export const formatRupiah = (val: number): string =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(val)
