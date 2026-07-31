export interface User {
  id: number
  name: string
  email: string
  role: 'admin'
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

export interface DashboardChartBulanan {
  bulan: number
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
  created_at: string
  updated_at: string
  foto: GaleriFoto[]
}


export interface Berita {
  id: number
  judul: string
  kategori: string
  thumbnail?: string | null
  ringkasan: string
  tanggal: string
  status: 'draft' | 'publish'
  created_at?: string
}

export interface Komisi {
  id: number
  nama: string
  icon: string
  foto?: string | null
  warna: string
  border: string
  badge: string
  deskripsi: string
  profil: string
  status?: 'draft' | 'publish'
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
  nama: string
  foto: string | null
  jabatan: string
  kategori: 'gembala_sidang' | 'majelis' | 'komisi'
  komisi_id: number | null
  deskripsi: string | null
  urutan: number
  status: 'draft' | 'publish'
  created_at?: string
  updated_at?: string
}

export interface AnggotaBidang {
  id: number
  bidang_id: number
  nama: string
  foto: string | null
  jabatan: string | null
  urutan: number
  created_at?: string
  updated_at?: string
}

export interface Bidang {
  id: number
  nama: string
  foto: string | null
  ketua: string
  deskripsi: string | null
  icon: string | null
  warna: string | null
  urutan: number
  status: 'draft' | 'publish'
  created_at?: string
  updated_at?: string
  anggota: AnggotaBidang[]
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
  whatsapp: string
}
