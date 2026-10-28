/**
 * Kategori rincian laporan keuangan — SATU sumber untuk form admin & halaman
 * publik.
 *
 * Revisi klien (2026-10-22): disamakan persis dengan format "Laporan Keuangan
 * Operasional DSCM" dari bendahara (4 pos pemasukan, 11 pos pengeluaran), agar
 * pengurus tinggal menyalin baris per baris dan publik melihat rincian yang sama
 * dengan laporan resmi.
 *
 * KATEGORI_LAMA dipertahankan hanya untuk MENAMPILKAN laporan bulan-bulan
 * sebelumnya yang masih memakai kategori lama — tidak ditawarkan untuk input baru.
 */

export interface KategoriOpsi {
  value: string
  label: string
}

export const KATEGORI_PEMASUKAN: KategoriOpsi[] = [
  { value: 'persembahan', label: 'Persembahan' },
  { value: 'perpuluhan', label: 'Perpuluhan' },
  { value: 'kontribusi_divisi', label: 'Kontribusi Divisi' },
  { value: 'pemasukan_lain', label: 'Pemasukan Lain-Lain' },
]

export const KATEGORI_PENGELUARAN: KategoriOpsi[] = [
  { value: 'beban_honor', label: 'Beban Honor, PK, Upah' },
  { value: 'beban_utility', label: 'Beban Utility' },
  { value: 'beban_iuran', label: 'Beban Iuran' },
  { value: 'beban_transportasi', label: 'Beban Transportasi' },
  { value: 'beban_kantor', label: 'Beban Kantor' },
  { value: 'beban_maintenance', label: 'Beban Maintenance' },
  { value: 'beban_penatalayanan', label: 'Beban Penatalayanan' },
  { value: 'beban_partisipasi', label: 'Beban Partisipasi/Buah Tangan' },
  { value: 'beban_pajak', label: 'Beban Pajak' },
  { value: 'beban_subsidi_divisi', label: 'Beban Subsidi Divisi' },
  { value: 'beban_lain', label: 'Beban Lain-Lain' },
]

/** Kategori sebelum revisi 2026-10-22 (hanya untuk tampilan laporan lama). */
export const KATEGORI_LAMA: Record<string, string> = {
  donasi: 'Donasi',
  operasional: 'Operasional Gereja',
  listrik: 'Listrik',
  air: 'Air',
  kegiatan: 'Kegiatan Pelayanan',
  misi: 'Misi',
  sosial: 'Bantuan Sosial',
  pemeliharaan: 'Pemeliharaan Gedung',
  lainnya: 'Lain-lain',
}

const LABEL: Record<string, string> = {
  ...KATEGORI_LAMA,
  ...Object.fromEntries([...KATEGORI_PEMASUKAN, ...KATEGORI_PENGELUARAN].map(k => [k.value, k.label])),
}

export const kategoriLabel = (k: string): string =>
  LABEL[k] ?? k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

