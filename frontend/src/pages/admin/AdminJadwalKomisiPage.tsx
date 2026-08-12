import { useState, useEffect, type FormEvent } from 'react'
import { Landmark, CalendarDays } from 'lucide-react'
import AppLayout from '@/components/AppLayout'
import api, { getApiError } from '@/lib/api'
import { sortJadwalByHariJam } from '@/lib/utils'
import type { JadwalKomisi, Komisi } from '@/types'

const HARI_OPTIONS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

const defaultForm = {
  komisi_id: '',
  nama_kegiatan: '',
  hari: 'Minggu',
  jam_mulai: '',
  lokasi: '',
  status: 'publish',
}

export default function AdminJadwalKomisiPage() {
  const [items, setItems] = useState<JadwalKomisi[]>([])
  const [komisiList, setKomisiList] = useState<Komisi[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<JadwalKomisi | null>(null)
  const [form, setForm] = useState(defaultForm)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  // Error validasi per-field dari respons 422 server (mis. komisi+hari+jam → duplikat)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)

  const loadData = async () => {
    try {
      const res = await api.get<JadwalKomisi[]>('/admin/jadwal-komisi')
      // Sortir (hari → jam) agar urutan tabel admin konsisten dengan halaman publik
      setItems(sortJadwalByHariJam(res.data))
      setErrorMsg('')
    } catch {
      setErrorMsg('Gagal memuat data jadwal komisi.')
      setTimeout(() => setErrorMsg(''), 5000)
    } finally {
      setLoading(false)
    }
  }

  const loadKomisi = async () => {
    try {
      const res = await api.get<Komisi[]>('/admin/komisi')
      setKomisiList(res.data)
    } catch {
      // Gagal memuat daftar komisi — tidak memblokir halaman
    }
  }

  useEffect(() => { loadData(); loadKomisi() }, [])

  const flash = (msg: string) => { setSuccessMsg(msg); setErrorMsg(''); setTimeout(() => setSuccessMsg(''), 3000) }
  const clearFieldErrors = () => setFieldErrors({})
  const fieldErr = (key: string) => fieldErrors[key]?.[0]
  const set = (k: string, v: string) => {
    // Hapus error validasi field yang sedang diubah
    setFieldErrors(fe => {
      if (!fe[k]) return fe
      const next = { ...fe }
      Object.keys(next).forEach(key => { if (key === k || key.startsWith(`${k}.`)) delete next[key] })
      return next
    })
    setForm(f => ({ ...f, [k]: v }))
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ ...defaultForm, komisi_id: komisiList[0] ? String(komisiList[0].id) : '' })
    clearFieldErrors()
    setFormOpen(true)
  }

  const openEdit = (item: JadwalKomisi) => {
    setEditing(item)
    setForm({
      komisi_id: String(item.komisi_id),
      nama_kegiatan: item.nama_kegiatan,
      hari: item.hari,
      jam_mulai: item.jam_mulai.slice(0, 5),
      lokasi: item.lokasi,
      status: item.status || 'publish',
    })
    clearFieldErrors()
    setFormOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const isUpdate = !!editing
      // lokasi kosong → tidak dikirim, backend memakai default "Main Hall Gereja"
      const body: {
        komisi_id: number
        nama_kegiatan: string
        hari: string
        jam_mulai: string
        status: string
        lokasi?: string
      } = {
        komisi_id: Number(form.komisi_id),
        nama_kegiatan: form.nama_kegiatan,
        hari: form.hari,
        jam_mulai: form.jam_mulai,
        status: form.status,
      }
      if (form.lokasi.trim()) body.lokasi = form.lokasi.trim()

      if (isUpdate) {
        await api.put(`/admin/jadwal-komisi/${editing!.id}`, body)
        flash('Jadwal komisi berhasil diperbarui.')
      } else {
        await api.post('/admin/jadwal-komisi', body)
        flash('Jadwal komisi berhasil ditambahkan.')
      }

      setFormOpen(false); setEditing(null); setForm(defaultForm); clearFieldErrors()
      await loadData()
    } catch (err) {
      // Tampilkan error validasi 422 per-field (pesan jelas dari server, mis. duplikat hari+jam)
      const axiosErr = err as { response?: { data?: { errors?: Record<string, string[]> } } }
      if (axiosErr.response?.data?.errors) setFieldErrors(axiosErr.response.data.errors)
      setErrorMsg(getApiError(err, 'Gagal menyimpan jadwal komisi.'))
      setTimeout(() => setErrorMsg(''), 8000)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus jadwal komisi ini?')) return
    try {
      await api.delete(`/admin/jadwal-komisi/${id}`)
      flash('Jadwal komisi berhasil dihapus.')
      await loadData()
    } catch (err) {
      setErrorMsg(getApiError(err, 'Gagal menghapus jadwal komisi.'))
      setTimeout(() => setErrorMsg(''), 5000)
    }
  }

  if (loading) return <AppLayout><div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between page-header">
          <div>
            <h1>Jadwal Komisi</h1>
            <p>Kelola jadwal kegiatan rutin komisi &bull; {items.length} jadwal</p>
          </div>
          {komisiList.length === 0 ? (
            <span className="text-xs text-ink-400 font-medium">Buat komisi terlebih dahulu</span>
          ) : (
            <button onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate} className="btn-admin btn-admin-primary">
              {formOpen && !editing ? 'Batal' : '+ Tambah Jadwal Komisi'}
            </button>
          )}
        </div>

        {successMsg && <div className="p-3 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 text-sm">{successMsg}</div>}
        {errorMsg && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{errorMsg}</div>}

        {komisiList.length === 0 && (
          <div className="glass p-6 text-center">
            <Landmark size={40} className="mx-auto mb-3 text-ink-300" />
            <p className="text-ink-600 font-medium text-sm">Belum ada komisi. Tambahkan komisi terlebih dahulu di halaman Komisi agar bisa membuat jadwal komisi.</p>
          </div>
        )}

        {formOpen && (
          <div className="glass p-6">
            <h2 className="font-display font-bold text-ink-950 text-lg mb-5">{editing ? 'Edit Jadwal Komisi' : 'Tambah Jadwal Komisi Baru'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4 max-w-3xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Komisi</label>
                  <select value={form.komisi_id} onChange={e => set('komisi_id', e.target.value)} required className={`input-admin ${fieldErr('komisi_id') ? '!border-red-400' : ''}`}>
                    <option value="" disabled>Pilih komisi...</option>
                    {komisiList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
                  </select>
                  {fieldErr('komisi_id') && <p className="text-red-600 text-xs mt-1.5">{fieldErr('komisi_id')}</p>}
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Nama Kegiatan</label>
                  <input type="text" value={form.nama_kegiatan} onChange={e => set('nama_kegiatan', e.target.value)} required
                    placeholder="Ibadah Komisi Pemuda / Latihan Musik / dll." className={`input-admin ${fieldErr('nama_kegiatan') ? '!border-red-400' : ''}`} />
                  {fieldErr('nama_kegiatan') && <p className="text-red-600 text-xs mt-1.5">{fieldErr('nama_kegiatan')}</p>}
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Hari</label>
                  <select value={form.hari} onChange={e => set('hari', e.target.value)} className={`input-admin ${fieldErr('hari') ? '!border-red-400' : ''}`}>
                    {HARI_OPTIONS.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                  {fieldErr('hari') && <p className="text-red-600 text-xs mt-1.5">{fieldErr('hari')}</p>}
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Jam Mulai</label>
                  <input type="time" value={form.jam_mulai} onChange={e => set('jam_mulai', e.target.value)} required className={`input-admin ${fieldErr('jam_mulai') ? '!border-red-400' : ''}`} />
                  {fieldErr('jam_mulai') && <p className="text-red-600 text-xs mt-1.5">{fieldErr('jam_mulai')}</p>}
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Lokasi <span className="text-ink-400 font-normal">(opsional)</span></label>
                  <input type="text" value={form.lokasi} onChange={e => set('lokasi', e.target.value)}
                    placeholder="Main Hall Gereja" className="input-admin" />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Status</label>
                  <select value={form.status} onChange={e => set('status', e.target.value)} className={`input-admin ${fieldErr('status') ? '!border-red-400' : ''}`}>
                    <option value="publish">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                  {fieldErr('status') && <p className="text-red-600 text-xs mt-1.5">{fieldErr('status')}</p>}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }} className="btn-admin btn-admin-ghost flex-1">Batal</button>
                <button type="submit" disabled={saving} className="btn-admin btn-admin-primary flex-1 disabled:opacity-60">
                  {saving ? 'Menyimpan...' : (editing ? 'Perbarui Jadwal' : 'Simpan Jadwal')}
                </button>
              </div>
            </form>
          </div>
        )}

        {items.length === 0 ? (
          <div className="glass p-8 text-center"><CalendarDays size={40} className="mx-auto mb-3 text-ink-300" /><p className="text-ink-500 font-medium">Belum ada jadwal komisi.</p></div>
        ) : (
          <div className="glass overflow-hidden">
            <table className="table-admin">
              <thead>
                <tr>
                  <th>Komisi</th>
                  <th>Kegiatan</th>
                  <th>Hari</th>
                  <th>Jam</th>
                  <th>Lokasi</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td className="font-semibold text-ink-900">
                      {item.komisi?.nama ?? `Komisi #${item.komisi_id}`}
                    </td>
                    <td className="text-ink-600">{item.nama_kegiatan}</td>
                    <td className="text-ink-600">{item.hari}</td>
                    <td className="text-ink-600">{item.jam_mulai.slice(0, 5)}</td>
                    <td className="text-ink-600">{item.lokasi}</td>
                    <td>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${item.status === 'publish' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                        {item.status || 'publish'}
                      </span>
                    </td>
                    <td className="text-right space-x-2">
                      <button onClick={() => openEdit(item)} className="btn-admin btn-admin-ghost btn-admin-sm">Edit</button>
                      <button onClick={() => handleDelete(item.id)} className="btn-admin btn-admin-danger btn-admin-sm">Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
