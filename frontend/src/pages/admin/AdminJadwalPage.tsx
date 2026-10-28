import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AppLayout from '@/components/AppLayout'
import api from '@/lib/api'
import { sortJadwalByHariJam } from '@/lib/utils'
import type { JadwalIbadah } from '@/types'

export default function AdminJadwalPage() {
  const [jadwal, setJadwal] = useState<JadwalIbadah[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<number | null>(null)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const fetchJadwal = () => {
    setLoading(true)
    api.get<JadwalIbadah[]>('/jadwal')
      // Sortir (hari → jam) agar urutan tabel admin konsisten dengan halaman publik
      .then(res => setJadwal(sortJadwalByHariJam(res.data)))
      .catch(() => setErrorMsg('Gagal memuat data jadwal.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchJadwal() }, [])

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus jadwal ini?')) return
    setDeleting(id)
    try {
      await api.delete(`/admin/jadwal/${id}`)
      setSuccessMsg('Jadwal berhasil dihapus.')
      setJadwal(prev => prev.filter(j => j.id !== id))
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch {
      setErrorMsg('Gagal menghapus jadwal.')
    } finally { setDeleting(null) }
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between page-header">
          <div>
            <h1>Jadwal Ibadah</h1>
            <p>Kelola jadwal ibadah gereja &bull; {jadwal.length} jadwal</p>
          </div>
          <Link to="/admin/jadwal/create" className="btn-admin btn-admin-primary">
            + Tambah Jadwal
          </Link>
        </div>

        {successMsg && <div className="p-3 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 text-sm">{successMsg}</div>}
        {errorMsg && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{errorMsg}</div>}

        <div className="glass overflow-hidden">
          {loading ? (
            <div className="p-8 flex items-center gap-3 text-ink-400 font-sans text-sm">
              <div className="w-5 h-5 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
              Memuat jadwal...
            </div>
          ) : jadwal.length === 0 ? (
            <div className="p-8 text-center text-ink-500">Belum ada jadwal ibadah.</div>
          ) : (
            <table className="table-admin">
              <thead>
                <tr>
                  <th>Nama Ibadah</th>
                  <th>Hari</th>
                  <th>Jam</th>
                  <th>Pendeta</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {jadwal.map(j => (
                  <tr key={j.id}>
                    <td className="font-semibold text-ink-900">{j.nama_ibadah}</td>
                    <td className="text-ink-600">{j.hari}</td>
                    <td className="text-ink-600">{j.jam_mulai.slice(0, 5)}</td>
                    <td className="text-ink-600">{j.pendeta || '—'}</td>
                    <td>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${j.status === 'publish' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                        {j.status || 'publish'}
                      </span>
                    </td>
                    <td className="text-right space-x-2">
                      <Link to={`/admin/jadwal/${j.id}/edit`} className="btn-admin btn-admin-ghost btn-admin-sm">Edit</Link>
                      <button onClick={() => handleDelete(j.id)} disabled={deleting === j.id}
                        className="btn-admin btn-admin-danger btn-admin-sm disabled:opacity-50">
                        {deleting === j.id ? '...' : 'Hapus'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
