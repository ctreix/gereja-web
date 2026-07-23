import { useState, useEffect, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import api, { getApiError } from '@/lib/api'
import { useImageUpload } from '@/hooks/useImageUpload'

type ArtikelKategori = 'Rohani' | 'Parenting' | 'Psikologi' | 'Pendidikan' | 'Keluarga'

interface Artikel {
  id: number
  judul: string
  penulis: string
  kategori: ArtikelKategori
  thumbnail: string
  ringkasan: string
  tanggal: string
  status: 'draft' | 'publish'
}

const KATEGORI: ArtikelKategori[] = ['Rohani', 'Parenting', 'Psikologi', 'Pendidikan', 'Keluarga']
const KATEGORI_COLOR: Record<ArtikelKategori, string> = {
  Rohani: 'bg-indigo-500/20 text-indigo-300', Parenting: 'bg-pink-500/20 text-pink-300',
  Psikologi: 'bg-teal-500/20 text-teal-300', Pendidikan: 'bg-amber-500/20 text-amber-300', Keluarga: 'bg-emerald-500/20 text-emerald-300',
}
const defaultForm = { judul: '', penulis: '', kategori: 'Rohani' as ArtikelKategori, thumbnail: '', ringkasan: '', tanggal: new Date().toISOString().slice(0, 10), status: 'draft' as 'draft' | 'publish' }
const inputClass = 'w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition'

export default function AdminArtikelPage() {
  const [items, setItems] = useState<Artikel[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Artikel | null>(null)
  const [form, setForm] = useState(defaultForm)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [filterKat, setFilterKat] = useState<ArtikelKategori | 'Semua'>('Semua')
  const img = useImageUpload()

  const loadData = async () => {
    try { const res = await api.get<Artikel[]>('/admin/artikel'); setItems(res.data) } catch { setErrorMsg('Gagal memuat data artikel.') } finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])

  const flash = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000) }
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const openCreate = () => { setEditing(null); setForm(defaultForm); img.clear(); setFormOpen(true) }
  const openEdit = (item: Artikel) => {
    setEditing(item)
    setForm({ judul: item.judul, penulis: item.penulis || '', kategori: item.kategori, thumbnail: item.thumbnail || '', ringkasan: item.ringkasan || '', tanggal: item.tanggal, status: item.status })
    // Set existing thumbnail as preview (don't use handleFile since it's already a data URL)
    img.clear()
    setFormOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const thumbnail = img.preview || form.thumbnail
      const body = { ...form, thumbnail }
      if (editing) { await api.put(`/admin/artikel/${editing.id}`, body); flash('Artikel berhasil diperbarui.') }
      else { await api.post('/admin/artikel', body); flash('Artikel berhasil ditambahkan.') }
      setFormOpen(false); setEditing(null); setForm(defaultForm); img.clear(); await loadData()
    } catch (err) { flash(getApiError(err, 'Gagal menyimpan artikel.')) }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus artikel ini?')) return
    try { await api.delete(`/admin/artikel/${id}`); flash('Artikel berhasil dihapus.'); await loadData() }
    catch (err) { flash(getApiError(err, 'Gagal menghapus artikel.')) }
  }

  const togglePublish = async (item: Artikel) => {
    try { await api.put(`/admin/artikel/${item.id}`, { ...item, status: item.status === 'publish' ? 'draft' : 'publish' }); await loadData() }
    catch (err) { flash(getApiError(err, 'Gagal mengubah status.')) }
  }

  const filtered = filterKat === 'Semua' ? items : items.filter(i => i.kategori === filterKat)

  if (loading) return <AppLayout><div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-white">Artikel</h1>
            <p className="text-slate-400 text-sm mt-1">Kelola konten artikel rohani dan informatif &bull; <span className="text-emerald-400">{items.filter(i => i.status === 'publish').length} dipublikasikan</span></p></div>
          <button onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/30">
            {formOpen && !editing ? 'Batal' : '+ Tambah Artikel'}</button>
        </div>
        {successMsg && <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">{successMsg}</div>}
        {errorMsg && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{errorMsg}</div>}

        {formOpen && (
          <div className="glass p-6">
            <h2 className="text-lg font-semibold text-white mb-5">{editing ? 'Edit Artikel' : 'Tambah Artikel Baru'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2"><label className="block text-sm font-medium text-slate-300 mb-1.5">Judul Artikel</label>
                  <input type="text" value={form.judul} onChange={e => set('judul', e.target.value)} required placeholder="Masukkan judul artikel" className={inputClass} /></div>
                <div><label className="block text-sm font-medium text-slate-300 mb-1.5">Nama Penulis</label>
                  <input type="text" value={form.penulis} onChange={e => set('penulis', e.target.value)} placeholder="Pdt. Nama Lengkap" className={inputClass} /></div>
                <div><label className="block text-sm font-medium text-slate-300 mb-1.5">Kategori</label>
                  <select value={form.kategori} onChange={e => set('kategori', e.target.value)} className={inputClass}>
                    {KATEGORI.map(k => <option key={k} value={k}>{k}</option>)}
                  </select></div>
                <div><label className="block text-sm font-medium text-slate-300 mb-1.5">Tanggal Publikasi</label>
                  <input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} className={inputClass} /></div>
                <div><label className="block text-sm font-medium text-slate-300 mb-1.5">Status</label>
                  <select value={form.status} onChange={e => set('status', e.target.value)} className={inputClass}>
                    <option value="draft">Draft</option><option value="publish">Publish</option></select></div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Thumbnail</label>
                  <input
                    type="file" accept="image/*"
                    onChange={e => img.handleFile(e.target.files?.[0])}
                    className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 file:cursor-pointer cursor-pointer"
                  />
                  <p className="text-xs text-slate-500 mt-1">Format: JPG, PNG, WebP, GIF. Maks 5 MB.</p>
                  {img.error && (
                    <p className="mt-2 text-red-400 text-xs flex items-center gap-1">
                      <span>⚠️</span> {img.error}
                    </p>
                  )}
                  {img.isProcessing && (
                    <p className="mt-2 text-indigo-400 text-xs flex items-center gap-1">
                      <span className="w-3 h-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                      Memproses gambar...
                    </p>
                  )}
                  {(img.preview || form.thumbnail) && (
                    <div className="mt-3 relative inline-block">
                      <img
                        src={img.preview || form.thumbnail}
                        alt="Thumbnail preview"
                        className="h-32 w-48 object-cover rounded-xl border border-slate-700"
                      />
                      <button
                        type="button"
                        onClick={() => { img.clear() }}
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500/80 hover:bg-red-500 text-white text-xs flex items-center justify-center transition"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
                <div className="md:col-span-2"><label className="block text-sm font-medium text-slate-300 mb-1.5">Ringkasan / Konten</label>
                  <textarea value={form.ringkasan} onChange={e => set('ringkasan', e.target.value)} required rows={5} placeholder="Isi ringkasan atau konten artikel..." className={inputClass} style={{ resize: 'vertical' }} /></div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }} className="flex-1 py-3 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 font-medium transition">Batal</button>
                <button type="submit" className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition">{editing ? 'Perbarui Artikel' : 'Simpan Artikel'}</button>
              </div>
            </form>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {(['Semua', ...KATEGORI] as const).map(k => (
            <button key={k} onClick={() => setFilterKat(k)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition ${filterKat === k ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'}`}>{k}</button>
          ))}
        </div>

        <div className="glass overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center"><p className="text-4xl mb-3">{'\uD83D\uDCDD'}</p><p className="text-slate-400 font-medium">{items.length === 0 ? 'Belum ada artikel.' : 'Tidak ada artikel dalam kategori ini.'}</p></div>
          ) : (
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-700/50">
                <th className="text-left px-6 py-4 text-slate-400 font-medium">Thumbnail</th>
                <th className="text-left px-6 py-4 text-slate-400 font-medium">Judul</th>
                <th className="text-left px-6 py-4 text-slate-400 font-medium">Penulis</th>
                <th className="text-left px-6 py-4 text-slate-400 font-medium">Kategori</th>
                <th className="text-left px-6 py-4 text-slate-400 font-medium">Tanggal</th>
                <th className="text-left px-6 py-4 text-slate-400 font-medium">Status</th>
                <th className="text-right px-6 py-4 text-slate-400 font-medium">Aksi</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(item => (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition">
                    <td className="px-6 py-4">{item.thumbnail ? <img src={item.thumbnail} alt={item.judul} className="w-14 h-10 object-cover rounded-lg border border-slate-700" /> : <div className="w-14 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-sm">{'\uD83D\uDCDD'}</div>}</td>
                    <td className="px-6 py-4"><p className="font-medium text-white">{item.judul}</p><p className="text-slate-500 text-xs mt-0.5 max-w-xs truncate">{item.ringkasan}</p></td>
                    <td className="px-6 py-4 text-slate-300">{item.penulis || '\u2014'}</td>
                    <td className="px-6 py-4"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${KATEGORI_COLOR[item.kategori]}`}>{item.kategori}</span></td>
                    <td className="px-6 py-4 text-slate-400">{new Date(item.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td className="px-6 py-4"><button onClick={() => togglePublish(item)}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${item.status === 'publish' ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}>
                      {item.status === 'publish' ? '\u2713 Publish' : 'Draft'}</button></td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button onClick={() => openEdit(item)} className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white text-xs font-medium transition">Edit</button>
                      <button onClick={() => handleDelete(item.id)} className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 text-xs font-medium transition">Hapus</button>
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
