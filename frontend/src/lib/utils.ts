

/**
 * Petakan error validasi login (bentuk Laravel `{errors: {field: [msg]}}`)
 * menjadi pesan per-field yang ramah pengguna (Indonesia).
 *
 * Backend mengirim pesan default framework (Inggris, mis. "The username
 * field is required." / "These credentials do not match our records.")
 * — dipetakan di sini agar UI konsisten berbahasa Indonesia. Error yang
 * tidak dikenali dikembalikan sebagai pesan kredensial umum.
 *
 * Dipakai LoginPage (admin) & FinanceGuard (finance).
 */
export function mapLoginFieldErrors(errors?: Record<string, string[]> | null): Record<string, string> {
  if (!errors) return {}

  const out: Record<string, string> = {}
  const pick = (key: 'username' | 'password') => {
    const msg = errors[key]?.[0]?.toLowerCase() ?? ''
    if (!msg) return
    if (msg.includes('required')) {
      out[key] = key === 'username' ? 'Username wajib diisi.' : 'Password wajib diisi.'
    } else if (key === 'username' && msg.includes('throttle')) {
      out[key] = 'Terlalu banyak percobaan login. Silakan tunggu beberapa saat.'
    } else {
      out[key] = 'Username atau password salah.'
    }
  }
  pick('username')
  pick('password')
  return out
}

import { API_ORIGIN } from '@/lib/env'

/**
 * SATU helper untuk semua URL gambar di aplikasi ini.
 *
 * Aturan:
 * 1. Jika `url` null/undefined/kosong → return null (biarkan komponen
 *    menentukan placeholder masing-masing, misal gradient atau emoji).
 * 2. Jika `url` sudah full URL (http/https/data:) → return apa adanya.
 * 3. Jika `url` berupa path relatif (mis. `galeri/abc.jpg` dari kolom
 *    DB / image_url) → dianggap path di disk storage PUBLIC, jadi di-load
 *    dari `{API_ORIGIN}/storage/{path}`.
 */
export function getImageUrl(url: string | null | undefined): string | null {
  if (!url) return null
  // Sudah full URL atau base64 → langsung pakai
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url
  }
  // Path relatif = path di storage public → selalu dilayani di bawah /storage.
  const clean = url.startsWith('/') ? url : `/${url}`
  const path = clean.startsWith('/storage/') ? clean : `/storage${clean}`
  return `${API_ORIGIN}${path}`
}

const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
})

/**
 * Format angka ke format Rupiah (IDR).
 * Contoh: 150000000 → "Rp 150.000.000"
 *
 * Aman terhadap data kosong/rusak (bug "RpNaN"):
 *   - Menerima number | string | null | undefined (Laravel decimal datang
 *     sebagai string dari JSON).
 *   - Jika nilai tidak bisa dikonversi ke angka finite (null/undefined/NaN/
 *     teks acak) → tampilkan "Rp 0" (fallback identik dengan nol sungguhan) —
 *     TIDAK PERNAH "RpNaN".
 */
export const formatRupiah = (val: number | string | null | undefined): string => {
  const n = Number(val)
  if (!Number.isFinite(n)) return rupiahFormatter.format(0)
  return rupiahFormatter.format(n)
}

/**
 * Konversi nilai (string decimal dari JSON / null / undefined) ke number aman.
 * String "1.500.000,00" (format id-ID) → Number() menghasilkan NaN; helper ini
 * menormalkan angka polos terlebih dahulu, lalu fallback ke 0 untuk nilai
 * yang tidak valid. Dipakai semua agregasi agar tidak pernah menghasilkan NaN.
 */
export const safeNum = (val: number | string | null | undefined): number => {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0
  if (typeof val === 'string') {
    // Decimal polos dari Laravel ("1500000.00") langsung bisa di-Number.
    const direct = Number(val)
    if (Number.isFinite(direct)) return direct
    // Fallback format id-ID ("1.500.000,00"): hapus titik ribuan, koma → titik
    const cleaned = val.replace(/\./g, '').replace(',', '.')
    const n = Number(cleaned)
    return Number.isFinite(n) ? n : 0
  }
  return 0
}

/**
 * Surplus / Defisit — selisih pemasukan − pengeluaran (bukan "saldo" kas).
 * Dipakai halaman publik Laporan Keuangan & dashboard admin.
 */
export function surplusData(masuk: number | string | null | undefined, keluar: number | string | null | undefined) {
  const net = safeNum(masuk) - safeNum(keluar)
  const isSurplus = net >= 0
  return {
    net,
    isSurplus,
    label: isSurplus ? 'Surplus' : 'Defisit',
  }
}

/**
 * Format tanggal lahir (YYYY-MM-DD dari API) ke format Indonesia yang mudah dibaca.
 * Contoh: "1978-05-12" → "12 Mei 1978".
 *
 * Aman terhadap null/undefined/string rusak — return '' agar komponen
 * bisa menampilkan placeholder elegan (mis. "—") saat data tidak tersedia.
 */
export function formatTanggalLahir(date: string | null | undefined): string {
  if (!date) return ''
  const d = new Date(`${date}T00:00:00`)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

/**
 * Nama singkat / panggilan pengurus dengan fallback:
 * nama_panggilan → nama_lengkap → nama (legacy).
 */
export function namaPanggilan(p: { nama: string; nama_panggilan?: string | null; nama_lengkap?: string | null }): string {
  return (p.nama_panggilan?.trim() || p.nama_lengkap?.trim() || p.nama).trim()
}

/**
 * Nama lengkap pengurus dengan fallback ke nama legacy.
 */
export function namaLengkap(p: { nama: string; nama_lengkap?: string | null }): string {
  return (p.nama_lengkap?.trim() || p.nama).trim()
}

/** Urutan hari dalam sepekan (Senin → Minggu) — dipakai semua sortir jadwal. */
export const HARI_ORDER = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

/** Peringkat hari untuk sortir; hari tidak dikenal ditempatkan di paling akhir. */
function dayRank(hari: string): number {
  const idx = HARI_ORDER.indexOf(hari)
  return idx === -1 ? HARI_ORDER.length : idx
}

/** Konversi "HH:MM" / "H:MM" menjadi menit sejak tengah malam (nilai rusak → 0). */
export function toMinutes(jam: string): number {
  const [h, m] = jam.split(':').map(Number)
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0)
}

/**
 * Sortir jadwal deterministik: urutkan hari sesuai HARI_ORDER (Senin→Minggu),
 * lalu jam mulai (tercepat → terakhir). Dipakai halaman /jadwal, landing page,
 * dan detail komisi agar konsisten — tidak bergantung urutan data API.
 */
export function sortJadwalByHariJam<T extends { hari: string; jam_mulai: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const dayDiff = dayRank(a.hari) - dayRank(b.hari)
    if (dayDiff !== 0) return dayDiff
    return toMinutes(a.jam_mulai) - toMinutes(b.jam_mulai)
  })
}

const NAVBAR_HEIGHT = 88 // 80px navbar + 8px safety margin

/**
 * Scroll ke target section dengan offset navbar.
 * SATU-SATUNYA fungsi scroll — semua komponen WAJIB menggunakan ini.
 */
export function scrollToSectionEl(targetId: string): boolean {
  if (!targetId) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return true
  }

  const el = document.getElementById(targetId)
  if (!el) return false

  const top = el.getBoundingClientRect().top + window.scrollY - NAVBAR_HEIGHT
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  return true
}

