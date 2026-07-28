import { useState, useEffect, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import { getApiError } from '@/lib/api'
import {
  getAdminRenungan,
  createRenungan,
  updateRenungan,
  deleteRenungan,
  toggleRenunganStatus,
  type RenunganItem,
} from '@/lib/renunganService'

const defaultForm = { judul: '', ringkasan: '', tanggal: new Date().toISOString().slice(0, 10), status: 'draft' as 'draft' | 'publish' }

export default function AdminRenunganPage() {
  const [items, setItems] = useState<RenunganItem[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<RenunganItem | null>(null)
  const [form, setForm] = useState(defaultForm)
  const [gambarFile, setGambarFile] = useState<File | null>(null)
  const [gambarPreview, setGambarPreview] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const loadData = async () => {
    try {
      const data = await getAdminRenungan()
      setItems(data)
    } catch { setErrorMsg('Gagal memuat data renungan.') }
    finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])

  const flash = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000) }
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))
  const openCreate = () => { setEditing(null); setForm(defaultForm); setGambarFile(null); setGambarPreview(null); setFormOpen(true) }
  const openEdit = (item: RenunganItem) => { setEditing(item); setForm({ judul: item.judul, ringkasan: item.ringkasan || '', tanggal: item.tanggal, status: item.status }); setGambarFile(null); setGambarPreview(null); setFormOpen(true) }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const body = { judul: form.judul, ringkasan: form.ringkasan, tanggal: form.tanggal, status: form.status, gambar: gambarFile }
      if (editing) { await updateRenungan(editing.id, body); flash('Renungan berhasil diperbarui.') }
      else { await createRenungan(body); flash('Renungan berhasil ditambahkan.') }
      setFormOpen(false); setEditing(null); setForm(defaultForm); setGambarFile(null); setGambarPreview(null); await loadData()
    } catch (err) { flash(getApiError(err, 'Gagal menyimpan renungan.')) }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus renungan ini?')) return
    try { await deleteRenungan(id); flash('Renungan berhasil dihapus.'); await loadData() }
    catch (err) { flash(getApiError(err, 'Gagal menghapus renungan.')) }
  }

  const handleTogglePublish = async (item: RenunganItem) => {
    try {
      await toggleRenunganStatus(item.id, {
        judul: item.judul,
        ringkasan: item.ringkasan,
        tanggal: item.tanggal,
        status: item.status === 'publish' ? 'draft' : 'publish',
      })
      await loadData()
    }
    catch (err) { flash(getApiError(err, 'Gagal mengubah status.')) }
  }

  if (loading) return <AppLayout><div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between page-header">
          <div>
            <h1>Renungan Harian</h1>
            <p>Kelola konten renungan rohani &bull; <span className="text-gold-600 font-semibold">{items.filter(i => i.status === 'publish').length} dipublikasikan</span></p>
          </div>
          <button onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate}
            className="btn-admin btn-admin-primary">
            {formOpen && !editing ? 'Batal' : '+ Tambah Renungan'}
          </button>
        </div>

        {successMsg && <div className="p-3 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 text-sm">{successMsg}</div>}
        {errorMsg && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{errorMsg}</div>}

        {formOpen && (
          <div className="glass p-6">
            <h2 className="font-display font-bold text-ink-950 text-lg mb-5">{editing ? 'Edit Renungan' : 'Tambah Renungan Baru'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Judul Renungan</label>
                <input type="text" value={form.judul} onChange={e => set('judul', e.target.value)} required placeholder="Masukkan judul renungan" className="input-admin" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Tanggal</label>
                  <input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} className="input-admin" />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Status</label>
                  <select value={form.status} onChange={e => set('status', e.target.value)} className="input-admin">
                    <option value="draft">Draft</option><option value="publish">Publish</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Gambar</label>
                <input type="file" accept="image/*" onChange={e => {
                  const f = e.target.files?.[0] || null
                  setGambarFile(f)
                  if (f) {
                    const reader = new FileReader()
                    reader.onload = (ev) => setGambarPreview(ev.target?.result as string)
                    reader.readAsDataURL(f)
                  } else {
                    setGambarPreview(null)
                  }
                }} className="input-admin" />
                {(editing?.gambar && !gambarFile) && (
                  <div className="mt-2 relative w-20 h-20 rounded-xl overflow-hidden border border-ivory-200">
                    <img src={editing.gambar} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
                {gambarPreview && (
                  <div className="mt-2 relative w-20 h-20 rounded-xl overflow-hidden border border-ivory-200">
                    <img src={gambarPreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Ringkasan / Konten</label>
                <textarea value={form.ringkasan} onChange={e => set('ringkasan', e.target.value)} required rows={5} placeholder="Isi ringkasan renungan..." className="input-admin" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }} className="btn-admin btn-admin-ghost flex-1">Batal</button>
                <button type="submit" className="btn-admin btn-admin-primary flex-1">{editing ? 'Perbarui Renungan' : 'Simpan Renungan'}</button>
              </div>
            </form>
          </div>
        )}

        <div className="glass overflow-hidden">
          {items.length === 0 ? (
            <div className="p-8 text-center"><p className="text-4xl mb-3">📖</p><p className="text-ink-500 font-medium">Belum ada renungan. Klik &quot;+ Tambah Renungan&quot; untuk memulai.</p></div>
          ) : (
            <table className="table-admin">
              <thead><tr><th>Judul</th><th>Tanggal</th><th>Status</th><th className="text-right">Aksi</th></tr></thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td><p className="font-semibold text-ink-900">{item.judul}</p><p className="text-ink-400 text-xs mt-0.5 max-w-xs truncate">{item.ringkasan}</p></td>
                    <td className="text-ink-400">{new Date(item.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td>
                      <button onClick={() => handleTogglePublish(item)}
                        className={`badge-admin cursor-pointer transition ${item.status === 'publish' ? 'badge-publish' : 'badge-draft'}`}>
                        {item.status === 'publish' ? '✓ Publish' : 'Draft'}
                      </button>
                    </td>
                    <td className="text-right space-x-2">
                      <button onClick={() => openEdit(item)} className="btn-admin btn-admin-ghost btn-admin-sm">Edit</button>
                      <button onClick={() => handleDelete(item.id)} className="btn-admin btn-admin-danger btn-admin-sm">Hapus</button>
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
