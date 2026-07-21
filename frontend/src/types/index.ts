export interface User {
  id: number
  name: string
  email: string
  role: 'admin' | 'anggota'
}

export interface JadwalIbadah {
  id: number
  nama_ibadah: string
  jenis_ibadah: 'raya' | 'harian'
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

export interface Keuangan {
  id: number
  user_id: number
  jenis: 'pemasukan' | 'pengeluaran'
  nominal: number
  keterangan: string
  tanggal_transaksi: string
  user?: User
}

export interface KeuanganRingkasan {
  total_pemasukan: number
  total_pengeluaran: number
  saldo: number
  grafik: {
    labels: string[]
    pemasukan: number[]
    pengeluaran: number[]
  }
}

export interface AdminDashboard {
  total_jemaat: number
  total_jadwal: number
  total_absensi: number
  statistik_jadwal: {
    id: number
    nama_ibadah: string
    jenis_ibadah: string
    jumlah_hadir: number
  }[]
  tren_kehadiran?: {
    tanggal: string
    jumlah: number
  }[]
}

export interface JemaatDashboard {
  user: User
  jadwal: {
    raya: JadwalIbadah[]
    harian: JadwalIbadah[]
  }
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
