import { useEffect, useState, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import api from '@/lib/api'
import type { Absensi, User, JadwalIbadah } from '@/types'

export default function AdminAbsensiPage() {
  const [absensi, setAbsensi] = useState<Absensi[]>([])
  const [jemaatList, setJemaatList] = useState<User[]>([])
  const [jadwalList, setJadwalList] = useState<JadwalIbadah[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  
  const [userId, setUserId] = useState('')
  const [jadwalId, setJadwalId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState<number | null>(null)
  
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const fetchData = async () => {
    setLoading(true)
    try {
      const [resAbsensi, resFormData] = await Promise.all([
        api.get<Absensi[]>('/admin/absensi'),
        api.get<{ jemaat: User[]; jadwal: JadwalIbadah[] }>('/admin/absensi/form-data')
      ])
      setAbsensi(resAbsensi.data)
      setJemaatList(resFormData.data.jemaat)
      setJadwalList(resFormData.data.jadwal)
    } catch {
      setErrorMsg('Gagal memuat data absensi.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!userId || !jadwalId) return
    setErrorMsg('')
    setSuccessMsg('')
    setSubmitting(true)
    try {
      const res = await api.post('/admin/absensi', {
        user_id: userId,
        jadwal_ibadah_id: jadwalId,
      })
      setAbsensi(prev => [res.data.data, ...prev])
      setSuccessMsg('Absensi berhasil dicatat.')
      setFormOpen(false)
      setUserId('')
      setJadwalId('')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message ?? 'Gagal mencatat absensi.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus absensi ini?')) return
    setDeleting(id)
    try {
      await api.delete(`/admin/absensi/${id}`)
      setAbsensi(prev => prev.filter(a => a.id !== id))
      setSuccessMsg('Data absensi berhasil dihapus.')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch {
      setErrorMsg('Gagal menghapus absensi.')
    } finally {
      setDeleting(null)
    }
  }

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('id-ID', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    })

  const selectClass = "w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Absensi Kehadiran</h1>
            <p className="text-slate-400 text-sm mt-1">Catat dan pantau absensi jemaat</p>
          </div>
          <button
            onClick={() => setFormOpen(!formOpen)}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/30"
          >
            {formOpen ? 'Batal' : '+ Catat Absensi'}
          </button>
        </div>

        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">{successMsg}</div>
        )}
        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{errorMsg}</div>
        )}

        {formOpen && (
          <div className="glass p-6 max-w-xl">
            <h2 className="text-lg font-semibold text-white mb-4">Catat Absensi Jemaat</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Pilih Jemaat</label>
                <select
                  value={userId}
                  onChange={e => setUserId(e.target.value)}
                  required
                  className={selectClass}
                >
                  <option value="">-- Pilih Jemaat --</option>
                  {jemaatList.map(j => (
                    <option key={j.id} value={j.id}>{j.name} ({j.email})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Jadwal Ibadah</label>
                <select
                  value={jadwalId}
                  onChange={e => setJadwalId(e.target.value)}
                  required
                  className={selectClass}
                >
                  <option value="">-- Pilih Jadwal --</option>
                  {jadwalList.map(j => (
                    <option key={j.id} value={j.id}>{j.nama_ibadah} ({j.hari} - {j.jam_mulai.slice(0, 5)})</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold rounded-xl transition"
              >
                {submitting ? 'Menyimpan...' : 'Simpan Absensi'}
              </button>
            </form>
          </div>
        )}

        <div className="glass overflow-hidden">
          {loading ? (
            <div className="p-8 flex items-center gap-3 text-slate-400">
              <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              Memuat data absensi...
            </div>
          ) : absensi.length === 0 ? (
            <div className="p-8 text-center text-slate-500">Belum ada catatan absensi.</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Nama Jemaat</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Jadwal Ibadah</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Jenis</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Waktu Kehadiran</th>
                  <th className="text-right px-6 py-4 text-slate-400 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {absensi.map(a => (
                  <tr key={a.id} className="hover:bg-slate-800/30 transition">
                    <td className="px-6 py-4 font-medium text-white">{a.user?.name ?? '—'}</td>
                    <td className="px-6 py-4 text-slate-300">
                      {a.jadwal_ibadah ? `${a.jadwal_ibadah.nama_ibadah} (${a.jadwal_ibadah.hari})` : '—'}
                    </td>
                    <td className="px-6 py-4">
                      {a.jadwal_ibadah && (
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${a.jadwal_ibadah.jenis_ibadah === 'raya' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                          {a.jadwal_ibadah.jenis_ibadah}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-300">{formatDate(a.waktu_hadir)}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(a.id)}
                        disabled={deleting === a.id}
                        className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 text-xs font-medium transition disabled:opacity-50"
                      >
                        {deleting === a.id ? '...' : 'Hapus'}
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
