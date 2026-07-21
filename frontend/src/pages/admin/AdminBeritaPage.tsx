import { useState, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import { useLocalStorage } from '@/hooks/useLocalStorage'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Berita {
  id: string
  judul: string
  kategori: string
  ringkasan: string
  tanggal: string
  status: 'draft' | 'publish'
  created_at: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const KATEGORI = ['Pengumuman', 'Event', 'Sosial', 'Misi', 'Lainnya']

const defaultForm = {
  judul: '',
  kategori: 'Pengumuman',
  ringkasan: '',
  tanggal: new Date().toISOString().slice(0, 10),
  status: 'draft' as 'draft' | 'publish',
}

const inputClass =
  'w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition'

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminBeritaPage() {
  const [items, setItems] = useLocalStorage<Berita[]>('dscm_berita', [])
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Berita | null>(null)
  const [form, setForm] = useState(defaultForm)
  const [successMsg, setSuccessMsg] = useState('')

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const flash = (msg: string) => {
    setSuccessMsg(msg)
    setTimeout(() => setSuccessMsg(''), 3000)
  }

  const openCreate = () => {
    setEditing(null)
    setForm(defaultForm)
    setFormOpen(true)
  }

  const openEdit = (item: Berita) => {
    setEditing(item)
    setForm({
      judul: item.judul,
      kategori: item.kategori,
      ringkasan: item.ringkasan,
      tanggal: item.tanggal,
      status: item.status,
    })
    setFormOpen(true)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const data: Berita = {
      id: editing?.id ?? Date.now().toString(),
      ...form,
      created_at: editing?.created_at ?? new Date().toISOString(),
    }
    if (editing) {
      setItems(prev => prev.map(i => (i.id === editing.id ? data : i)))
      flash('Berita berhasil diperbarui.')
    } else {
      setItems(prev => [data, ...prev])
      flash('Berita berhasil ditambahkan.')
    }
    setFormOpen(false)
    setEditing(null)
    setForm(defaultForm)
  }

  const handleDelete = (id: string) => {
    if (!confirm('Yakin ingin menghapus berita ini?')) return
    setItems(prev => prev.filter(i => i.id !== id))
    flash('Berita berhasil dihapus.')
  }

  const togglePublish = (id: string) => {
    setItems(prev =>
      prev.map(i =>
        i.id === id ? { ...i, status: i.status === 'publish' ? 'draft' : 'publish' } : i
      )
    )
  }

  return (
    <AppLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Berita Gereja</h1>
            <p className="text-slate-400 text-sm mt-1">
              Kelola berita dan pengumuman gereja •{' '}
              <span className="text-emerald-400">
                {items.filter(i => i.status === 'publish').length} dipublikasikan
              </span>
            </p>
          </div>
          <button
            onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-all hover:shadow-lg hover:shadow-indigo-500/30"
          >
            {formOpen && !editing ? 'Batal' : '+ Tambah Berita'}
          </button>
        </div>

        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
            {successMsg}
          </div>
        )}

        {/* Form Panel */}
        {formOpen && (
          <div className="glass p-6">
            <h2 className="text-lg font-semibold text-white mb-5">
              {editing ? 'Edit Berita' : 'Tambah Berita Baru'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Judul Berita</label>
                <input
                  type="text"
                  value={form.judul}
                  onChange={e => set('judul', e.target.value)}
                  required
                  placeholder="Masukkan judul berita"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Kategori</label>
                  <select
                    value={form.kategori}
                    onChange={e => set('kategori', e.target.value)}
                    className={inputClass}
                  >
                    {KATEGORI.map(k => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Tanggal</label>
                  <input
                    type="date"
                    value={form.tanggal}
                    onChange={e => set('tanggal', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Status</label>
                  <select
                    value={form.status}
                    onChange={e => set('status', e.target.value)}
                    className={inputClass}
                  >
                    <option value="draft">Draft</option>
                    <option value="publish">Publish</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Ringkasan</label>
                <textarea
                  value={form.ringkasan}
                  onChange={e => set('ringkasan', e.target.value)}
                  required
                  rows={4}
                  placeholder="Isi ringkasan berita..."
                  className={inputClass}
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setFormOpen(false); setEditing(null) }}
                  className="flex-1 py-3 rounded-xl border border-slate-700 text-slate-400 hover:text-white transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition"
                >
                  {editing ? 'Perbarui Berita' : 'Simpan Berita'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* List */}
        <div className="glass overflow-hidden">
          {items.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-4xl mb-3">📰</p>
              <p className="text-slate-400 font-medium">Belum ada berita. Klik "+ Tambah Berita" untuk memulai.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Judul</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Kategori</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Tanggal</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Status</th>
                  <th className="text-right px-6 py-4 text-slate-400 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {items.map(item => (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition">
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{item.judul}</p>
                      <p className="text-slate-500 text-xs mt-0.5 max-w-sm truncate">{item.ringkasan}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-medium">
                        {item.kategori}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {new Date(item.tanggal).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => togglePublish(item.id)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                          item.status === 'publish'
                            ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                            : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                        }`}
                      >
                        {item.status === 'publish' ? '✓ Publish' : 'Draft'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => openEdit(item)}
                        className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white text-xs font-medium transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 text-xs font-medium transition"
                      >
                        Hapus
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
