import { useState, useEffect, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import api, { getApiError } from '@/lib/api'

import type { Komisi } from '@/types'

const ICON_OPTIONS = ['\uD83D\uDD25', '\uD83C\uDF38', '\uD83D\uDD4A\uFE0F', '\u2B50', '\uD83C\uDFB5', '\u2764\uFE0F', '\uD83D\uDC4F', '\u271D\uFE0F', '\uD83C\uDF3F', '\uD83C\uDFAD', '\uD83D\uDCD6', '\uD83D\uDC51']

const defaultForm = { nama: '', icon: '\u271D\uFE0F', warna: '', border: '', badge: '', deskripsi: '', profil: '' }

const inputClass = 'w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition'

export default function AdminKomisiPage() {
  const [items, setItems] = useState<Komisi[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Komisi | null>(null)
  const [form, setForm] = useState(defaultForm)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const loadData = async () => {
    try { const res = await api.get<Komisi[]>('/admin/komisi'); setItems(res.data) } catch { setErrorMsg('Gagal memuat data komisi.') } finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])

  const flash = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000) }
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const openCreate = () => { setEditing(null); setForm(defaultForm); setFormOpen(true) }
  const openEdit = (item: Komisi) => { setEditing(item); setForm({ nama: item.nama, icon: item.icon, warna: item.warna || '', border: item.border || '', badge: item.badge || '', deskripsi: item.deskripsi || '', profil: item.profil || '' }); setFormOpen(true) }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      if (editing) { await api.put(`/admin/komisi/${editing.id}`, form); flash('Komisi berhasil diperbarui.') }
      else { await api.post('/admin/komisi', form); flash('Komisi berhasil ditambahkan.') }
      setFormOpen(false); setEditing(null); setForm(defaultForm); await loadData()
    } catch (err) { flash(getApiError(err, 'Gagal menyimpan komisi.')) }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus komisi ini?')) return
    try { await api.delete(`/admin/komisi/${id}`); flash('Komisi berhasil dihapus.'); await loadData() }
    catch (err) { flash(getApiError(err, 'Gagal menghapus komisi.')) }
  }

  if (loading) return <AppLayout><div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-white">Komisi & Bidang</h1><p className="text-slate-400 text-sm mt-1">Kelola komisi dan bidang pelayanan gereja &bull; {items.length} komisi</p></div>
          <button onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/30">
            {formOpen && !editing ? 'Batal' : '+ Tambah Komisi'}</button>
        </div>

        {successMsg && <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">{successMsg}</div>}
        {errorMsg && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{errorMsg}</div>}

        {formOpen && (
          <div className="glass p-6">
            <h2 className="text-lg font-semibold text-white mb-5">{editing ? 'Edit Komisi' : 'Tambah Komisi Baru'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Pilih Ikon</label>
                <div className="flex flex-wrap gap-2">
                  {ICON_OPTIONS.map(ic => (
                    <button key={ic} type="button" onClick={() => set('icon', ic)}
                      className={`w-10 h-10 rounded-xl text-xl transition ${form.icon === ic ? 'bg-indigo-600 ring-2 ring-indigo-400' : 'bg-slate-800 hover:bg-slate-700 border border-slate-700'}`}>{ic}</button>
                  ))}
                  <input type="text" value={form.icon} onChange={e => set('icon', e.target.value)} placeholder="Emoji" maxLength={2}
                    className="w-24 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-center focus:outline-none focus:border-indigo-500" />
                </div>
              </div>
              <div><label className="block text-sm font-medium text-slate-300 mb-1.5">Nama Komisi</label>
                <input type="text" value={form.nama} onChange={e => set('nama', e.target.value)} required placeholder="Komisi Pemuda / Tim Musik / dll." className={inputClass} /></div>
              <div><label className="block text-sm font-medium text-slate-300 mb-1.5">Deskripsi Singkat</label>
                <textarea value={form.deskripsi} onChange={e => set('deskripsi', e.target.value)} rows={2} placeholder="Deskripsi singkat yang tampil di landing page..." className={inputClass} style={{ resize: 'vertical' }} /></div>
              <div><label className="block text-sm font-medium text-slate-300 mb-1.5">Profil Lengkap</label>
                <textarea value={form.profil} onChange={e => set('profil', e.target.value)} rows={3} placeholder="Profil lengkap komisi yang tampil di modal detail..." className={inputClass} style={{ resize: 'vertical' }} /></div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }}
                  className="flex-1 py-3 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 font-medium transition">Batal</button>
                <button type="submit" className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition">
                  {editing ? 'Perbarui Komisi' : 'Simpan Komisi'}</button>
              </div>
            </form>
          </div>
        )}

        {items.length === 0 ? (
          <div className="glass p-12 text-center"><p className="text-4xl mb-3">{'\uD83C\uDFDB\uFE0F'}</p><p className="text-slate-400 font-medium">Belum ada komisi. Klik &quot;+ Tambah Komisi&quot; untuk memulai.</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map(item => (
              <div key={item.id} className="glass p-6">
                <div className="flex items-start justify-between mb-4">
                  <span className="text-4xl">{item.icon}</span>
                  <div className="flex gap-1.5">
                    <button onClick={() => openEdit(item)} className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white text-xs font-medium transition">Edit</button>
                    <button onClick={() => handleDelete(item.id)} className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 text-xs font-medium transition">Hapus</button>
                  </div>
                </div>
                <h3 className="font-bold text-white text-lg mb-2">{item.nama}</h3>
                <p className="text-slate-400 text-sm leading-relaxed line-clamp-2">{item.deskripsi}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
