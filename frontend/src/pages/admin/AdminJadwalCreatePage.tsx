import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '@/components/AppLayout'
import InputField from '@/components/InputField'
import api from '@/lib/api'

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

export default function AdminJadwalCreatePage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ nama_ibadah: '', hari: 'Minggu', jam_mulai: '09:00', pendeta: '', lokasi: '', status: 'publish' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (key: string, val: string) => {
    // Hapus error validasi field yang sedang diubah
    setErrors(e => {
      if (!e[key]) return e
      const next = { ...e }
      delete next[key]
      return next
    })
    setForm(f => ({ ...f, [key]: val }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrors({}); setErrorMsg(''); setLoading(true)
    try { await api.post('/admin/jadwal', form); navigate('/admin/jadwal') }
    catch (err: any) {
      const apiErrors = err.response?.data?.errors ?? {}
      const flat: Record<string, string> = {}
      Object.entries(apiErrors).forEach(([k, v]) => { flat[k] = (v as string[])[0] })
      setErrors(flat)
      // Jika ada error per-field, jangan tampilkan banner (pesan umum 422 "The given data was invalid." hanya bising)
      setErrorMsg(Object.keys(flat).length ? '' : (err.response?.data?.message || 'Gagal menyimpan jadwal. Coba lagi.'))
      setTimeout(() => setErrorMsg(''), 8000)
    } finally { setLoading(false) }
  }

  const fe = (field: string) => errors[field] ? <p className="text-red-600 text-xs mt-1">{errors[field]}</p> : null
  const feClass = (field: string) => errors[field] ? ' !border-red-400' : ''

  return (
    <AppLayout>
      <div className="max-w-2xl space-y-6">
        <div className="page-header">
          <h1>Tambah Jadwal Ibadah</h1>
          <p>Isi form berikut untuk menambah jadwal baru</p>
        </div>

        {errorMsg && <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{errorMsg}</div>}

        <div className="glass p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <InputField id="nama_ibadah" label="Nama Ibadah" size="md" value={form.nama_ibadah} onChange={v => set('nama_ibadah', v)} required placeholder="Ibadah Raya Minggu" error={errors.nama_ibadah} />
            <div>
              <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Hari</label>
              <select id="hari" value={form.hari} onChange={e => set('hari', e.target.value)} className={`input-admin${feClass('hari')}`}>
                {HARI.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
              {fe('hari')}
            </div>
            <InputField id="jam_mulai" label="Jam Mulai" type="time" size="md" value={form.jam_mulai} onChange={v => set('jam_mulai', v)} required error={errors.jam_mulai} />
            <InputField id="pendeta" label={<>Pendeta <span className="text-ink-400">(opsional)</span></>} size="md" value={form.pendeta} onChange={v => set('pendeta', v)} placeholder="Boleh dikosongkan" error={errors.pendeta} />
            <InputField id="lokasi" label={<>Lokasi <span className="text-ink-400">(opsional)</span></>} size="md" value={form.lokasi} onChange={v => set('lokasi', v)} placeholder="Main Hall Gereja" error={errors.lokasi} />
            <div>
              <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Status</label>
              <select id="status" value={form.status} onChange={e => set('status', e.target.value)} className={`input-admin${feClass('status')}`}>
                <option value="publish">Published</option>
                <option value="draft">Draft</option>
              </select>
              {fe('status')}
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => navigate('/admin/jadwal')} className="btn-admin btn-admin-ghost flex-1">Batal</button>
              <button id="btn-simpan-jadwal" type="submit" disabled={loading} className="btn-admin btn-admin-primary flex-1 disabled:opacity-60">
                {loading ? 'Menyimpan...' : 'Simpan Jadwal'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  )
}
