import { useState, useEffect, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import api, { getApiError } from '@/lib/api'
import type { Komisi } from '@/types'

const ICON_OPTIONS = ['🔥', '🌸', '🕊️', '⭐', '🎵', '❤️', '👏', '✝️', '🌿', '🎭', '📖', '👑']
const defaultForm = { nama: '', icon: '✝️', warna: '', border: '', badge: '', deskripsi: '', profil: '', status: 'publish' }

export default function AdminKomisiPage() {
  const [items, setItems] = useState<Komisi[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Komisi | null>(null)
  const [form, setForm] = useState(defaultForm)
  const [fotoFile, setFotoFile] = useState<File | null>(null)
  const [filePreview, setFilePreview] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const loadData = async () => {
    try { const res = await api.get<Komisi[]>('/admin/komisi'); setItems(res.data) }
    catch { setErrorMsg('Gagal memuat data komisi.') }
    finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])

  const flash = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000) }
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))
  const openCreate = () => { setEditing(null); setForm(defaultForm); setFotoFile(null); setFilePreview(null); setFormOpen(true) }
  const openEdit = (item: Komisi) => { setEditing(item); setForm({ nama: item.nama, icon: item.icon, warna: item.warna || '', border: item.border || '', badge: item.badge || '', deskripsi: item.deskripsi || '', profil: item.profil || '', status: item.status || 'publish' }); setFotoFile(null); setFilePreview(null); setFormOpen(true) }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const fd = new FormData()
      fd.append('nama', form.nama)
      fd.append('icon', form.icon)
      fd.append('warna', form.warna)
      fd.append('border', form.border)
      fd.append('badge', form.badge)
      fd.append('deskripsi', form.deskripsi)
      fd.append('profil', form.profil)
      fd.append('status', form.status)
      if (fotoFile) fd.append('foto', fotoFile)

      if (editing) {
        await api.put(`/admin/komisi/${editing.id}`, fd)
        flash('Komisi berhasil diperbarui.')
      } else {
        await api.post('/admin/komisi', fd)
        flash('Komisi berhasil ditambahkan.')
      }
      setFormOpen(false); setEditing(null); setForm(defaultForm); setFotoFile(null); setFilePreview(null); await loadData()
    } catch (err) { flash(getApiError(err, 'Gagal menyimpan komisi.')) }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus komisi ini?')) return
    try { await api.delete(`/admin/komisi/${id}`); flash('Komisi berhasil dihapus.'); await loadData() }
    catch (err) { flash(getApiError(err, 'Gagal menghapus komisi.')) }
  }

  if (loading) return <AppLayout><div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between page-header">
          <div>
            <h1>Komisi & Bidang</h1>
            <p>Kelola komisi dan bidang pelayanan gereja &bull; {items.length} komisi</p>
          </div>
          <button onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate} className="btn-admin btn-admin-primary">
            {formOpen && !editing ? 'Batal' : '+ Tambah Komisi'}
          </button>
        </div>

        {successMsg && <div className="p-3 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 text-sm">{successMsg}</div>}
        {errorMsg && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{errorMsg}</div>}

        {formOpen && (
          <div className="glass p-6">
            <h2 className="font-display font-bold text-ink-950 text-lg mb-5">{editing ? 'Edit Komisi' : 'Tambah Komisi Baru'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-2">Pilih Ikon</label>
                <div className="flex flex-wrap gap-2">
                  {ICON_OPTIONS.map(ic => (
                    <button key={ic} type="button" onClick={() => set('icon', ic)}
                      className={`w-10 h-10 rounded-xl text-xl transition-all duration-200 ${form.icon === ic ? 'bg-gold-600 text-white ring-2 ring-gold-400 shadow-[0_2px_8px_rgba(202,145,24,0.3)]' : 'bg-ivory-100 hover:bg-ivory-200 text-ink-600 border border-ivory-200'}`}>{ic}</button>
                  ))}
                  <input type="text" value={form.icon} onChange={e => set('icon', e.target.value)} placeholder="Emoji" maxLength={2}
                    className="w-24 px-3 py-2 rounded-xl bg-ivory-100 border border-ivory-200 text-ink-900 text-center focus:outline-none focus:border-gold-500" />
                </div>
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Nama Komisi</label>
                <input type="text" value={form.nama} onChange={e => set('nama', e.target.value)} required placeholder="Komisi Pemuda / Tim Musik / dll." className="input-admin" />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Foto / Gambar</label>
                <input type="file" accept="image/*" onChange={e => {
                  const f = e.target.files?.[0] || null
                  setFotoFile(f)
                  if (f) {
                    const reader = new FileReader()
                    reader.onload = (ev) => setFilePreview(ev.target?.result as string)
                    reader.readAsDataURL(f)
                  } else {
                    setFilePreview(null)
                  }
                }} className="input-admin" />
                {(editing?.foto && !fotoFile) && (
                  <div className="mt-2 relative w-20 h-20 rounded-xl overflow-hidden border border-ivory-200">
                    <img src={editing.foto} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
                {filePreview && (
                  <div className="mt-2 relative w-20 h-20 rounded-xl overflow-hidden border border-ivory-200">
                    <img src={filePreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Status</label>
                <select value={form.status} onChange={e => set('status', e.target.value)} className="input-admin">
                  <option value="publish">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Deskripsi Singkat</label>
                <textarea value={form.deskripsi} onChange={e => set('deskripsi', e.target.value)} rows={2} placeholder="Deskripsi singkat yang tampil di landing page..." className="input-admin" />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Profil Lengkap</label>
                <textarea value={form.profil} onChange={e => set('profil', e.target.value)} rows={3} placeholder="Profil lengkap komisi..." className="input-admin" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }} className="btn-admin btn-admin-ghost flex-1">Batal</button>
                <button type="submit" className="btn-admin btn-admin-primary flex-1">{editing ? 'Perbarui Komisi' : 'Simpan Komisi'}</button>
              </div>
            </form>
          </div>
        )}

        {items.length === 0 ? (
          <div className="glass p-8 text-center"><p className="text-4xl mb-3">🏛️</p><p className="text-ink-500 font-medium">Belum ada komisi. Klik "+ Tambah Komisi" untuk memulai.</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map(item => (
              <div key={item.id} className="glass p-6 hover:shadow-[0_8px_28px_rgba(18,18,17,0.07)] transition-shadow duration-300">
                <div className="flex items-start justify-between mb-4">
                  <span className="text-4xl">{item.icon}</span>
                  <div className="flex gap-1.5">
                    <button onClick={() => openEdit(item)} className="btn-admin btn-admin-ghost btn-admin-sm">Edit</button>
                    <button onClick={() => handleDelete(item.id)} className="btn-admin btn-admin-danger btn-admin-sm">Hapus</button>
                  </div>
                </div>
                <h3 className="font-display font-bold text-ink-950 text-lg mb-2">{item.nama}</h3>
                <p className="font-sans text-ink-400 text-sm leading-relaxed line-clamp-2">{item.deskripsi}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
