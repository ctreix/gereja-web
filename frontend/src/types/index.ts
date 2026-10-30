export interface User {
  id: number
  name: string
  /** Identifier akun — dipakai login admin & member (email bukan atribut akun) */
  username: string
  role: 'admin' | 'member'
  created_at?: string
}

export interface JadwalIbadah {
  id: number
  nama_ibadah: string
  hari: string
  jam_mulai: string
  pendeta: string
  lokasi: string
  status?: 'draft' | 'publish'
  created_at?: string
  updated_at?: string
}

export interface JadwalKomisi {
  id: number
  komisi_id: number
  nama_kegiatan: string
  hari: string
  jam_mulai: string
  lokasi: string
  status?: 'draft' | 'publish'
  /** Relasi komisi (nama) yang dimuat API untuk tampilan publik */
  komisi?: {
    id: number
    nama: string
  } | null
  created_at?: string
  updated_at?: string
}

export interface DashboardChartBulanan {
  bulan: number
  tahun: number
  total_pemasukan: number
  total_pengeluaran: number
}

export interface RecentBerita {
  id: number
  judul: string
  kategori: string
  tanggal: string
  status: 'draft' | 'publish'
}

export interface RecentJadwal {
  id: number
  nama_ibadah: string
  hari: string
  jam_mulai: string
  status: 'draft' | 'publish'
}

export interface AdminDashboard {
  total_users: number
  /** Jumlah akun member (role 'member') — tampil di stat card dashboard */
  total_member: number
  total_jadwal: number
  total_berita: number
  total_komisi: number
  total_album: number
  total_pengurus: number
  total_bidang: number
  ringkasan_keuangan: {
    total_pemasukan: number
    total_pengeluaran: number
    saldo: number
  }
  chart_bulanan: DashboardChartBulanan[]
  recent_berita: RecentBerita[]
  recent_jadwal: RecentJadwal[]
}

/** GET /admin/statistik-pengunjung — pengunjung = unik per hari (WIB) */
export interface StatistikPengunjung {
  hari_ini: number
  bulan_ini: number
  total: number
  tayangan_bulan_ini: number
  grafik_30_hari: { tanggal: string; pengunjung: number; tayangan: number }[]
  halaman_populer: { path: string; label: string; tayangan: number }[]
}

/** GET /admin/statistik-pengunjung/rekap?dari&sampai — rekap rentang tanggal */
export interface RekapPengunjung {
  dari: string
  sampai: string
  ringkasan: { pengunjung: number; tayangan: number; jumlah_hari: number; rata_rata_harian: number }
  per_hari: { tanggal: string; pengunjung: number; tayangan: number }[]
  per_halaman: { path: string; label: string; pengunjung: number; tayangan: number }[]
}


export interface PaginatedResponse<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface ApiError {
  message: string
  errors?: Record<string, string[]>
}

export interface GaleriFoto {
  id: number
  album_id: number
  data_url: string | null
  image_url: string | null
  filename: string
  urutan: number
  created_at?: string
  updated_at?: string
}


export interface GaleriAlbum {
  id: number
  judul: string
  deskripsi: string
  cover_image: string | null
  image_url: string | null
  status: 'publish' | 'draft'
  user_id?: number
  /** Lokasi tampil (checkbox admin) — Beranda & Halaman Galeri */
  tampil_beranda: boolean
  /** Komisi yang dikaitkan (many-to-many via pivot) */
  komisis: { id: number; nama: string }[]
  /** Bidang yang dikaitkan (many-to-many via pivot) */
  bidangs: { id: number; nama: string }[]
  created_at: string
  updated_at: string
  foto: GaleriFoto[]
}


export interface Berita {
  id: number
  judul: string
  kategori: string
  thumbnail?: string | null
  isi_berita: string
  tanggal: string
  status: 'draft' | 'publish'
  created_at?: string
}

export interface Komisi {
  id: number
  nama: string
  foto?: string | null
  warna: string
  border: string
  badge: string
  deskripsi: string
  status?: 'draft' | 'publish'
  /** Jadwal pelayanan komisi (hanya dimuat pada detail: /komisi/:id) */
  jadwal_komisi?: JadwalKomisi[]
  /** Album dokumentasi kegiatan yang dikaitkan ke komisi ini (detail saja) */
  galeri_albums?: GaleriAlbum[]
}

export interface RincianKeuangan {
  id: number
  laporan_id: number
  jenis: 'pemasukan' | 'pengeluaran'
  kategori: string
  deskripsi: string | null
  jumlah: number
  created_at?: string
  updated_at?: string
}

export interface LaporanKeuangan {
  id: number
  judul: string
  periode: string
  bulan: number | null
  tahun: number | null
  total_pemasukan: number
  total_pengeluaran: number
  saldo: number
  saldo_awal: number
  deskripsi: string
  status: 'draft' | 'publish'
  rincian?: RincianKeuangan[]
  /** Ada lampiran PDF laporan resmi (file di disk privat backend). */
  ada_lampiran?: boolean
  /** Nama file PDF asli. */
  lampiran_nama?: string | null
  created_at?: string
  updated_at?: string
}

export interface ChartDataPoint {
  bulan: number
  total_pemasukan: number
  total_pengeluaran: number
}

export interface ChartDataResponse {
  tahun: number
  data: ChartDataPoint[]
}

export interface Pengurus {
  id: number
  /** Legacy: nama lama (kompatibilitas API) — selalu = nama_lengkap */
  nama: string
  /** Nama singkat / panggilan (refinement Tentang Kami) */
  nama_panggilan: string | null
  /** Nama lengkap */
  nama_lengkap: string | null
  /** Tempat lahir */
  tempat_lahir: string | null
  /** Tanggal lahir (YYYY-MM-DD) */
  tanggal_lahir: string | null
  foto: string | null
  jabatan: string
  deskripsi: string | null
  urutan: number
  status: 'draft' | 'publish'
  created_at?: string
  updated_at?: string
}

export interface Bidang {
  id: number
  nama: string
  foto: string | null
  deskripsi: string | null
  status: 'draft' | 'publish'
  created_at?: string
  updated_at?: string
  /** Album dokumentasi kegiatan yang dikaitkan ke bidang ini (detail saja) */
  galeri_albums?: GaleriAlbum[]
}

export interface Organisasi {
  gembala_sidang: Pengurus[]
  majelis: Pengurus[]
  komisi: Komisi[]
  bidang: Bidang[]
}

/**
 * Informasi Gereja — single source of truth (tabel `informasi_gereja`).
 * Hanya kontak, lokasi, dan media sosial yang dikelola admin.
 */
export interface InformasiGereja {
  alamat: string
  google_maps: string
  nomor_telepon: string
  email: string
  instagram: string
  facebook: string
  youtube: string
  tiktok: string
  whatsapp: string
  /** Saklar tampil/sembunyi media sosial (default true; revisi 2026-10-28) */
  tampil_instagram?: boolean
  tampil_facebook?: boolean
  tampil_youtube?: boolean
  tampil_tiktok?: boolean
}
