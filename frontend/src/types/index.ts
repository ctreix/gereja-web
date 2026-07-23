export interface User {
  id: number
  name: string
  email: string
  role: 'admin' | 'anggota'
}

export interface JadwalIbadah {
  id: number
  nama_ibadah: string
  hari: string
  jam_mulai: string
  pendeta: string
  lokasi: string
  created_at?: string
  updated_at?: string
}

export interface Absensi {
  id: number
  user_id: number
  jadwal_ibadah_id: number
  waktu_hadir: string
  user?: User
  jadwal_ibadah?: JadwalIbadah
}

export interface AdminDashboard {
  total_jemaat: number
  total_jadwal: number
  total_absensi: number
  total_berita: number
  total_artikel: number
  total_komisi: number
  total_album: number
  ringkasan_keuangan: {
    total_pemasukan: number
    total_pengeluaran: number
    saldo: number
  }
  statistik_jadwal: {
    id: number
    nama_ibadah: string
    jumlah_hadir: number
  }[]
  tren_kehadiran?: {
    tanggal: string
    jumlah: number
  }[]
}

export interface JemaatDashboard {
  user: User
  jadwal: JadwalIbadah[]
  keuangan: {
    total_pemasukan: number
    total_pengeluaran: number
    saldo: number
  }
  riwayat_absensi: Absensi[]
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
  data_url: string
  filename: string
  urutan: number
  created_at?: string
  updated_at?: string
}

export interface GaleriAlbum {
  id: number
  judul: string
  deskripsi: string
  cover_image: string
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
  ringkasan: string
  tanggal: string
  status: 'draft' | 'publish'
  created_at?: string
}

export interface Artikel {
  id: number
  judul: string
  penulis: string
  kategori: string
  thumbnail: string
  ringkasan: string
  tanggal: string
  status: 'draft' | 'publish'
  created_at?: string
}

export interface Komisi {
  id: number
  nama: string
  icon: string
  warna: string
  border: string
  badge: string
  deskripsi: string
  profil: string
}

export interface LaporanKeuangan {
  id: number
  judul: string
  periode: string
  total_pemasukan: number
  total_pengeluaran: number
  saldo: number
  deskripsi: string
  status: 'draft' | 'publish'
  created_at?: string
}
