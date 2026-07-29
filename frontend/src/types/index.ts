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

export interface AdminDashboard {
  total_jemaat: number
  total_jadwal: number
  total_berita: number
  total_komisi: number
  total_album: number
  ringkasan_keuangan: {
    total_pemasukan: number
    total_pengeluaran: number
    saldo: number
  }
}

export interface JemaatDashboard {
  user: User
  jadwal: JadwalIbadah[]
  keuangan: {
    total_pemasukan: number
    total_pengeluaran: number
    saldo: number
  }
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
