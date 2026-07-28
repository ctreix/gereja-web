/**
 * Renungan Service
 *
 * Mengambil data dari endpoint /renungan (dedicated resource, bukan kategori berita).
 * Backend memiliki tabel renungans sendiri, model Renungan, dan RenunganController.
 */

import api from './api'

export interface RenunganItem {
  id: number
  judul: string
  ringkasan: string
  tanggal: string
  status: 'draft' | 'publish'
  gambar?: string | null
}

/** Ambil semua renungan yang published (untuk public) */
export async function getRenungan(): Promise<RenunganItem[]> {
  const res = await api.get<RenunganItem[]>('/renungan')
  return res.data
}

/** Ambil semua renungan untuk admin (termasuk draft) */
export async function getAdminRenungan(): Promise<RenunganItem[]> {
  const res = await api.get<RenunganItem[]>('/admin/renungan')
  return res.data
}

/** Buat renungan baru — dukung file upload via FormData */
export async function createRenungan(
  data: {
    judul: string
    ringkasan: string
    tanggal: string
    status: string
    gambar?: File | null
  }
): Promise<void> {
  const fd = new FormData()
  fd.append('judul', data.judul)
  fd.append('ringkasan', data.ringkasan)
  fd.append('tanggal', data.tanggal)
  fd.append('status', data.status)
  if (data.gambar) fd.append('gambar', data.gambar)
  await api.post('/admin/renungan', fd)
}

/** Perbarui renungan — dukung file upload via FormData */
export async function updateRenungan(
  id: number,
  data: {
    judul: string
    ringkasan: string
    tanggal: string
    status: string
    gambar?: File | null
  }
): Promise<void> {
  const fd = new FormData()
  fd.append('judul', data.judul)
  fd.append('ringkasan', data.ringkasan)
  fd.append('tanggal', data.tanggal)
  fd.append('status', data.status)
  if (data.gambar) fd.append('gambar', data.gambar)
  await api.put(`/admin/renungan/${id}`, fd)
}

/** Hapus renungan */
export async function deleteRenungan(id: number): Promise<void> {
  await api.delete(`/admin/renungan/${id}`)
}

/**
 * Toggle status publish/draft.
 * Controller menerima judul, ringkasan, tanggal, status (tanpa kategori).
 */
export async function toggleRenunganStatus(
  id: number,
  data: {
    judul: string
    ringkasan: string
    tanggal: string
    status: string
  }
): Promise<void> {
  await api.put(`/admin/renungan/${id}`, data)
}
