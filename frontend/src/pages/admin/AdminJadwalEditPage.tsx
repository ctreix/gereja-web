import { useState, useEffect, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppLayout from '@/components/AppLayout'
import api from '@/lib/api'
import type { JadwalIbadah } from '@/types'

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

export default function AdminJadwalEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    nama_ibadah: '', jenis_ibadah: 'raya', hari: 'Minggu',
    jam_mulai: '09:00', pendeta: '', lokasi: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get<JadwalIbadah>(`/admin/jadwal/${id}`)
      .then(res => {
        const j = res.data
        setForm({
          nama_ibadah: j.nama_ibadah,
          jenis_ibadah: j.jenis_ibadah,
          hari: j.hari,
          jam_mulai: j.jam_mulai.slice(0, 5),
          pendeta: j.pendeta,
          lokasi: j.lokasi ?? '',
        })
      })
      .catch(() => navigate('/admin/jadwal'))
      .finally(() => setLoading(false))
  }, [id])

  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrors({})
    setSaving(true)
    try {
      await api.put(`/admin/jadwal/${id}`, form)
      navigate('/admin/jadwal')
    } catch (err: any) {
      const apiErrors = err.response?.data?.errors ?? {}
      const flat: Record<string, string> = {}
      Object.entries(apiErrors).forEach(([k, v]) => { flat[k] = (v as string[])[0] })
      setErrors(flat)
    } finally {
      setSaving(false)
    }
  }

  const fe = (field: string) => errors[field]
    ? <p className="text-red-400 text-xs mt-1">{errors[field]}</p>
    : null

  const inputClass = "w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center gap-3 text-slate-400 p-8">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          Memuat data...
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Edit Jadwal Ibadah</h1>
          <p className="text-slate-400 text-sm mt-1">Perbarui informasi jadwal ibadah</p>
        </div>

        <div className="glass p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Nama Ibadah</label>
              <input id="edit-nama_ibadah" type="text" value={form.nama_ibadah} onChange={e => set('nama_ibadah', e.target.value)} required className={inputClass} />
              {fe('nama_ibadah')}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Jenis Ibadah</label>
                <select id="edit-jenis_ibadah" value={form.jenis_ibadah} onChange={e => set('jenis_ibadah', e.target.value)} className={inputClass}>
                  <option value="raya">Raya</option>
                  <option value="harian">Harian</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Hari</label>
                <select id="edit-hari" value={form.hari} onChange={e => set('hari', e.target.value)} className={inputClass}>
                  {HARI.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Jam Mulai</label>
              <input id="edit-jam_mulai" type="time" value={form.jam_mulai} onChange={e => set('jam_mulai', e.target.value)} required className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Pendeta</label>
              <input id="edit-pendeta" type="text" value={form.pendeta} onChange={e => set('pendeta', e.target.value)} required className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Lokasi</label>
              <input id="edit-lokasi" type="text" value={form.lokasi} onChange={e => set('lokasi', e.target.value)} placeholder="Main Hall Gereja" className={inputClass} />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => navigate('/admin/jadwal')} className="flex-1 py-3 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 font-medium transition">
                Batal
              </button>
              <button id="btn-update-jadwal" type="submit" disabled={saving} className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold rounded-xl transition-all">
                {saving ? 'Menyimpan...' : 'Perbarui Jadwal'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  )
}
