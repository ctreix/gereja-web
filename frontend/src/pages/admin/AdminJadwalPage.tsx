import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AppLayout from '@/components/AppLayout'
import api from '@/lib/api'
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
      .then(res => setJadwal(res.data))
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
    } finally {
      setDeleting(null)
    }
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Jadwal Ibadah</h1>
            <p className="text-slate-400 text-sm mt-1">Kelola jadwal ibadah gereja</p>
          </div>
          <Link
            id="btn-tambah-jadwal"
            to="/admin/jadwal/create"
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/30"
          >
            + Tambah Jadwal
          </Link>
        </div>

        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">{successMsg}</div>
        )}
        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{errorMsg}</div>
        )}

        <div className="glass overflow-hidden">
          {loading ? (
            <div className="p-8 flex items-center gap-3 text-slate-400">
              <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              Memuat jadwal...
            </div>
          ) : jadwal.length === 0 ? (
            <div className="p-8 text-center text-slate-500">Belum ada jadwal ibadah.</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Nama Ibadah</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Jenis</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Hari</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Jam</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Pendeta</th>
                  <th className="text-right px-6 py-4 text-slate-400 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {jadwal.map(j => (
                  <tr key={j.id} className="hover:bg-slate-800/30 transition">
                    <td className="px-6 py-4 font-medium text-white">{j.nama_ibadah}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${j.jenis_ibadah === 'raya' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                        {j.jenis_ibadah}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-300">{j.hari}</td>
                    <td className="px-6 py-4 text-slate-300">{j.jam_mulai.slice(0, 5)}</td>
                    <td className="px-6 py-4 text-slate-300">{j.pendeta}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Link
                        to={`/admin/jadwal/${j.id}/edit`}
                        className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white text-xs font-medium transition"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(j.id)}
                        disabled={deleting === j.id}
                        className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 text-xs font-medium transition disabled:opacity-50"
                      >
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
