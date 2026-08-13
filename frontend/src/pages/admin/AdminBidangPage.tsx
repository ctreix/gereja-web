import { useState, useEffect, type FormEvent } from 'react'
import { ClipboardList } from 'lucide-react'
import AppLayout from '@/components/AppLayout'
import FotoRatioBadge from '@/components/FotoRatioBadge'
import UploadField from '@/components/UploadField'
import api, { getApiError } from '@/lib/api'
import { useImageUpload, createUploadFormData, sendUploadRequest } from '@/hooks/useImageUpload'
import { IMAGE_SPECS } from '@/lib/imageSpecs'
import type { Bidang } from '@/types'

const defaultForm = {
  nama: '', deskripsi: '', status: 'publish' as 'draft' | 'publish',
}

export default function AdminBidangPage() {
  const [items, setItems] = useState<Bidang[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Bidang | null>(null)
  const [form, setForm] = useState(defaultForm)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  // Error validasi per-field dari respons 422 server (mis. nama → duplikat)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)

  const foto = useImageUpload(IMAGE_SPECS.bidang)

  const loadData = async () => {
    try { const res = await api.get<Bidang[]>('/admin/bidang'); setItems(res.data); return res.data }
    catch { setErrorMsg('Gagal memuat data bidang.'); return [] }
    finally { setLoading(false) }
  }

  useEffect(() => { loadData() }, [])

  const flash = (msg: string) => { setSuccessMsg(msg); setErrorMsg(''); setTimeout(() => setSuccessMsg(''), 3000) }
  const clearFieldErrors = () => setFieldErrors({})
  const fieldErr = (key: string) => fieldErrors[key]?.[0]
  const set = (k: string, v: any) => {
    // Hapus error validasi field yang sedang diubah
    setFieldErrors(fe => {
      if (!fe[k]) return fe
      const next = { ...fe }
      Object.keys(next).forEach(key => { if (key === k || key.startsWith(`${k}.`)) delete next[key] })
      return next
    })
    setForm(f => ({ ...f, [k]: v }))
  }
  const openCreate = () => { setEditing(null); setForm(defaultForm); foto.clear(); clearFieldErrors(); setFormOpen(true) }
  const openEdit = (item: Bidang) => {
    setEditing(item)
    setForm({
      nama: item.nama, deskripsi: item.deskripsi || '', status: item.status || 'publish',
    })
    foto.clear()
    clearFieldErrors()
    setFormOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    // Blokir submit bila file terpilih tidak memenuhi spesifikasi / masih diproses
    if (foto.error || foto.isProcessing) {
      setErrorMsg(foto.isProcessing ? 'Gambar masih diproses. Tunggu sebentar lalu coba lagi.' : 'Foto tidak memenuhi spesifikasi (format, ukuran, atau resolusi). Periksa kembali file yang dipilih.')
      return
    }
    setSaving(true)
    try {
      const isUpdate = !!editing
      const fd = createUploadFormData(
        { nama: form.nama, deskripsi: form.deskripsi, status: form.status },
        'foto', foto.file, isUpdate
      )
      const endpoint = isUpdate ? `/admin/bidang/${editing!.id}` : '/admin/bidang'
      await sendUploadRequest(endpoint, fd)
      flash(isUpdate ? 'Bidang berhasil diperbarui.' : 'Bidang berhasil ditambahkan.')
      await loadData()
      setFormOpen(false); setEditing(null); setForm(defaultForm); foto.clear(); clearFieldErrors()
    } catch (err) {
      // Tampilkan error validasi 422 per-field (pesan jelas dari server, mis. duplikat nama)
      const axiosErr = err as { response?: { data?: { errors?: Record<string, string[]> } } }
      if (axiosErr.response?.data?.errors) setFieldErrors(axiosErr.response.data.errors)
      setErrorMsg(getApiError(err, 'Gagal menyimpan bidang.'))
      setTimeout(() => setErrorMsg(''), 8000)
    }
    finally { setSaving(false) }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus bidang ini?')) return
    try { await api.delete(`/admin/bidang/${id}`); flash('Bidang berhasil dihapus.'); await loadData() }
    catch (err) { flash(getApiError(err, 'Gagal menghapus bidang.')) }
  }

  if (loading) return <AppLayout><div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between page-header">
          <div>
            <h1>Bidang</h1>
            <p>Kelola bidang-bidang gereja &bull; {items.length} bidang</p>
          </div>
          <button onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate} className="btn-admin btn-admin-primary">
            {formOpen && !editing ? 'Batal' : '+ Tambah Bidang'}
          </button>
        </div>

        {successMsg && <div className="p-3 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 text-sm">{successMsg}</div>}
        {errorMsg && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{errorMsg}</div>}

        {formOpen && (
          <div className="glass p-6">
            <h2 className="font-display font-bold text-ink-950 text-lg mb-5">{editing ? 'Edit Bidang' : 'Tambah Bidang Baru'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Nama Bidang *</label>
                <input type="text" value={form.nama} onChange={e => set('nama', e.target.value)} required placeholder="Media / Diakonia" className={`input-admin ${fieldErr('nama') ? '!border-red-400' : ''}`} />
                {fieldErr('nama') && <p className="text-red-600 text-xs mt-1.5">{fieldErr('nama')}</p>}
              </div>
              <UploadField label="Foto Bidang" upload={foto} existingUrl={editing?.foto} spec={IMAGE_SPECS.bidang} saving={saving} />
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Deskripsi</label>
                <textarea value={form.deskripsi} onChange={e => set('deskripsi', e.target.value)} rows={3} placeholder="Deskripsi bidang..." className="input-admin" />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Status</label>
                <select value={form.status} onChange={e => set('status', e.target.value)} className={`input-admin ${fieldErr('status') ? '!border-red-400' : ''}`}>
                  <option value="publish">Published</option>
                  <option value="draft">Draft</option>
                </select>
                {fieldErr('status') && <p className="text-red-600 text-xs mt-1.5">{fieldErr('status')}</p>}
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }} className="btn-admin btn-admin-ghost flex-1">Batal</button>
                <button type="submit" disabled={saving} className="btn-admin btn-admin-primary flex-1 disabled:opacity-60">
                  {saving ? 'Mengunggah...' : (editing ? 'Perbarui Bidang' : 'Simpan Bidang')}
                </button>
              </div>
            </form>
          </div>
        )}

        {items.length === 0 ? (
          <div className="glass p-8 text-center"><p className="text-ink-500 font-medium">Belum ada bidang.</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map(item => (
              <div key={item.id} className="glass p-5 flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gold-50 overflow-hidden shrink-0 flex items-center justify-center">
                  {item.foto ? (
                    <img src={item.foto} alt={item.nama} className="w-full h-full object-cover" />
                  ) : (
                    <ClipboardList size={24} className="text-ink-300" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-display font-bold text-ink-950 text-lg truncate">{item.nama}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${item.status === 'publish' ? 'badge-publish' : 'badge-draft'}`}>
                      {item.status}
                    </span>
                  </div>
                  {item.deskripsi && <p className="text-ink-400 text-xs mt-1 line-clamp-2">{item.deskripsi}</p>}
                  <div className="mt-1.5">
                    <FotoRatioBadge foto={item.foto} expectedRatio={IMAGE_SPECS.bidang.ratio ?? '3:4'} label="Foto Bidang" />
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => openEdit(item)} className="btn-admin btn-admin-ghost btn-admin-sm flex-1">Edit</button>
                    <button onClick={() => handleDelete(item.id)} className="btn-admin btn-admin-danger btn-admin-sm">Hapus</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
