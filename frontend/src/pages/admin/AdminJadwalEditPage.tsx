import { useState, useEffect, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppLayout from '@/components/AppLayout'
import api from '@/lib/api'
import type { JadwalIbadah } from '@/types'

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

export default function AdminJadwalEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [form, setForm] = useState({ nama_ibadah: '', hari: 'Minggu', jam_mulai: '09:00', pendeta: '', lokasi: '', status: 'publish' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get<JadwalIbadah>(`/admin/jadwal/${id}`)
      .then(res => {
        const j = res.data
        setForm({ nama_ibadah: j.nama_ibadah, hari: j.hari, jam_mulai: j.jam_mulai.slice(0, 5), pendeta: j.pendeta, lokasi: j.lokasi ?? '', status: j.status ?? 'publish' })
      })
      .catch(() => navigate('/admin/jadwal'))
      .finally(() => setLoading(false))
  }, [id, navigate])

  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrors({}); setSaving(true)
    try { await api.put(`/admin/jadwal/${id}`, form); navigate('/admin/jadwal') }
    catch (err: any) {
      const apiErrors = err.response?.data?.errors ?? {}
      const flat: Record<string, string> = {}
      Object.entries(apiErrors).forEach(([k, v]) => { flat[k] = (v as string[])[0] })
      setErrors(flat)
    } finally { setSaving(false) }
  }

  const fe = (field: string) => errors[field] ? <p className="text-red-600 text-xs mt-1">{errors[field]}</p> : null

  if (loading) return <AppLayout><div className="flex items-center gap-3 text-ink-400 p-8"><div className="w-5 h-5 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" /> Memuat data...</div></AppLayout>

  return (
    <AppLayout>
      <div className="max-w-2xl space-y-6">
        <div className="page-header">
          <h1>Edit Jadwal Ibadah</h1>
          <p>Perbarui informasi jadwal ibadah</p>
        </div>

        <div className="glass p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Nama Ibadah</label>
              <input id="edit-nama_ibadah" type="text" value={form.nama_ibadah} onChange={e => set('nama_ibadah', e.target.value)} required className="input-admin" />
              {fe('nama_ibadah')}
            </div>
            <div>
              <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Hari</label>
              <select id="edit-hari" value={form.hari} onChange={e => set('hari', e.target.value)} className="input-admin">
                {HARI.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Jam Mulai</label>
              <input id="edit-jam_mulai" type="time" value={form.jam_mulai} onChange={e => set('jam_mulai', e.target.value)} required className="input-admin" />
            </div>
            <div>
              <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Pendeta</label>
              <input id="edit-pendeta" type="text" value={form.pendeta} onChange={e => set('pendeta', e.target.value)} required className="input-admin" />
            </div>
            <div>
              <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Lokasi</label>
              <input id="edit-lokasi" type="text" value={form.lokasi} onChange={e => set('lokasi', e.target.value)} placeholder="Main Hall Gereja" className="input-admin" />
            </div>
            <div>
              <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Status</label>
              <select id="edit-status" value={form.status} onChange={e => set('status', e.target.value)} className="input-admin">
                <option value="publish">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => navigate('/admin/jadwal')} className="btn-admin btn-admin-ghost flex-1">Batal</button>
              <button id="btn-update-jadwal" type="submit" disabled={saving} className="btn-admin btn-admin-primary flex-1 disabled:opacity-60">
                {saving ? 'Menyimpan...' : 'Perbarui Jadwal'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  )
}
