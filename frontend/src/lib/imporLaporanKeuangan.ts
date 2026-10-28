import { KATEGORI_PEMASUKAN, KATEGORI_PENGELUARAN } from '@/lib/kategoriKeuangan'

/**
 * Impor "Laporan Keuangan Operasional DSCM" dari spreadsheet bendahara
 * (revisi klien 2026-10-22).
 *
 * Tidak bergantung pada posisi kolom/baris tertentu: setiap baris dicari teks
 * keterangannya (dicocokkan ke kategori lewat kata kunci) dan angka nominalnya
 * (sel angka TERAKHIR di baris itu). Baris "Total …" & "Surplus" dipakai untuk
 * mencocokkan hasil hitung, bukan sebagai rincian. Bulan & tahun dibaca dari
 * judul (mis. "SEPTEMBER 2026") bila ada.
 */

export type Sel = string | number | boolean | Date | null | undefined
export type Baris = Sel[]

export interface RincianImpor {
  jenis: 'pemasukan' | 'pengeluaran'
  kategori: string
  jumlah: number
  /** Teks asli di file (untuk ditampilkan saat verifikasi). */
  teks: string
}

export interface HasilImpor {
  rincian: RincianImpor[]
  /** Baris yang punya nominal tapi keterangannya tidak dikenali. */
  tidakDikenal: { teks: string; jumlah: number }[]
  /** Total yang tertulis di file (bila ada) — untuk dicocokkan. */
  totalFile: { pemasukan?: number; pengeluaran?: number; surplus?: number }
  bulan?: number
  tahun?: number
}

const NAMA_BULAN = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember']

/** huruf kecil, hanya a-z0-9 — "Beban Honor, PK, Upah" → "bebanhonorpkupah" */
const norma = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

// Kata kunci (sudah dinormalisasi) per kategori. Urutan penting: yang lebih
// spesifik dicek lebih dulu ("pemasukanlainlain" sebelum pola umum "lainlain").
const KUNCI_PEMASUKAN: [string, string[]][] = [
  ['persembahan', ['persembahan']],
  ['perpuluhan', ['perpuluhan', 'persepuluhan']],
  ['kontribusi_divisi', ['kontribusidivisi', 'kontribusi']],
  ['pemasukan_lain', ['pemasukanlain', 'lainlain', 'lainnya']],
]
const KUNCI_PENGELUARAN: [string, string[]][] = [
  ['beban_honor', ['honor', 'upah', 'gaji']],
  ['beban_utility', ['utility', 'utilitas']],
  ['beban_iuran', ['iuran']],
  ['beban_transportasi', ['transport']],
  ['beban_kantor', ['kantor']],
  ['beban_maintenance', ['maintenance', 'pemeliharaan', 'perawatan']],
  ['beban_penatalayanan', ['penatalayanan']],
  ['beban_partisipasi', ['partisipasi', 'buahtangan']],
  ['beban_pajak', ['pajak']],
  ['beban_subsidi_divisi', ['subsidi']],
  ['beban_lain', ['bebanlain', 'lainlain', 'lainnya']],
]

/** Angka dari sel: number apa adanya; teks gaya Indonesia/Inggris → number. */
export function keAngka(v: Sel): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (typeof v !== 'string') return null
  let s = v.trim()
  if (!s || !/\d/.test(s)) return null
  const negatif = /^\(.*\)$/.test(s) || s.startsWith('-')
  s = s.replace(/rp\.?/i, '').replace(/[^\d.,]/g, '')
  if (!s) return null
  // Pemisah terakhir diikuti 1–2 digit = desimal; selain itu semua pemisah = ribuan
  const m = s.match(/[.,](\d{1,2})$/)
  const n = m
    ? parseFloat(s.slice(0, m.index).replace(/[.,]/g, '') + '.' + m[1])
    : parseFloat(s.replace(/[.,]/g, ''))
  if (!Number.isFinite(n)) return null
  return negatif ? -n : n
}

function cariKategori(teks: string, jenis: 'pemasukan' | 'pengeluaran'): string | null {
  const t = norma(teks)
  for (const [kat, kunci] of jenis === 'pemasukan' ? KUNCI_PEMASUKAN : KUNCI_PENGELUARAN) {
    if (kunci.some(k => t.includes(k))) return kat
  }
  return null
}

export function bacaLaporan(baris: Baris[]): HasilImpor {
  const hasil: HasilImpor = { rincian: [], tidakDikenal: [], totalFile: {} }
  let bagian: 'pemasukan' | 'pengeluaran' | null = null

  for (const row of baris) {
    const teksSel = row.filter((c): c is string => typeof c === 'string' && /[a-z]/i.test(c))
    const teks = teksSel.join(' ').replace(/\s+/g, ' ').trim()
    const t = norma(teks)

    // Periode dari judul, mis. "LAPORAN KEUANGAN ... SEPTEMBER 2026" — tahun
    // boleh di sel terpisah ("September" | 2026); baris periode bukan rincian.
    const semuaTeks = row.filter(c => c !== null && c !== undefined).map(String).join(' ').toLowerCase()
    const mb = semuaTeks.match(new RegExp(`\\b(${NAMA_BULAN.join('|')})\\b\\s*(20\\d{2})\\b`))
    if (mb) {
      if (!hasil.bulan) { hasil.bulan = NAMA_BULAN.indexOf(mb[1]) + 1; hasil.tahun = Number(mb[2]) }
      continue
    }

    // Sel angka TERAKHIR = nominal (abaikan sel teks berisi huruf, mis. judul)
    const angka = row
      .filter(c => typeof c === 'number' || (typeof c === 'string' && !/[a-z]/i.test(c.replace(/rp\.?/i, ''))))
      .map(keAngka)
      .filter((n): n is number => n !== null)
    const jumlah = angka.length ? angka[angka.length - 1] : null

    if (t.startsWith('total') && t.includes('pemasukan')) { if (jumlah !== null) hasil.totalFile.pemasukan = jumlah; continue }
    if (t.startsWith('total') && t.includes('pengeluaran')) { if (jumlah !== null) hasil.totalFile.pengeluaran = jumlah; continue }
    if (t.includes('surplus') || t.includes('defisit')) { if (jumlah !== null) hasil.totalFile.surplus = jumlah; continue }

    // Judul bagian ("PEMASUKAN:" / "PENGELUARAN:") — boleh di baris yang sama dengan nominal
    if (t === 'pemasukan' || t === 'penerimaan' || t === 'pendapatan') { bagian = 'pemasukan'; if (jumlah === null) continue }
    if (t === 'pengeluaran' || t === 'beban' || t === 'biaya') { bagian = 'pengeluaran'; if (jumlah === null) continue }

    if (jumlah === null || !teks) continue

    // Baris "Beban …" pasti pengeluaran walau judul bagian tidak terbaca
    const jenis: 'pemasukan' | 'pengeluaran' | null = t.startsWith('beban') ? 'pengeluaran' : bagian
    const kategori = jenis ? cariKategori(teks, jenis) : null
    if (!jenis || !kategori) { hasil.tidakDikenal.push({ teks, jumlah }); continue }

    // Kategori sama muncul dua kali → dijumlahkan
    const ada = hasil.rincian.find(r => r.jenis === jenis && r.kategori === kategori)
    if (ada) { ada.jumlah += jumlah; ada.teks += ` + ${teks}` }
    else hasil.rincian.push({ jenis, kategori, jumlah, teks })
  }

  // Urutkan sesuai format laporan resmi
  const urut = [...KATEGORI_PEMASUKAN, ...KATEGORI_PENGELUARAN].map(k => k.value)
  hasil.rincian.sort((a, b) => urut.indexOf(a.kategori) - urut.indexOf(b.kategori))
  return hasil
}

/** CSV sederhana (pemisah ; atau , — Excel Indonesia memakai ;) dengan tanda kutip. */
export function bacaCsv(teks: string): Baris[] {
  const barisPertama = teks.split(/\r?\n/).find(l => l.trim()) ?? ''
  const pemisah = (barisPertama.match(/;/g)?.length ?? 0) >= (barisPertama.match(/,/g)?.length ?? 0) ? ';' : ','
  const hasil: Baris[] = []
  let row: string[] = [], sel = '', kutip = false
  for (let i = 0; i < teks.length; i++) {
    const c = teks[i]
    if (kutip) {
      if (c === '"' && teks[i + 1] === '"') { sel += '"'; i++ }
      else if (c === '"') kutip = false
      else sel += c
    } else if (c === '"') kutip = true
    else if (c === pemisah) { row.push(sel); sel = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && teks[i + 1] === '\n') i++
      row.push(sel); hasil.push(row); row = []; sel = ''
    } else sel += c
  }
  if (sel || row.length) { row.push(sel); hasil.push(row) }
  return hasil
}
