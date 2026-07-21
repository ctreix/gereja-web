import { useState, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import { useLocalStorage } from '@/hooks/useLocalStorage'

// ─── Types ────────────────────────────────────────────────────────────────────

interface GaleriItem {
  id: string
  caption: string
  emoji: string
  keterangan: string
  created_at: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const EMOJI_OPTIONS = [
  '⛪', '🙌', '🎵', '👨‍👩‍👧‍👦', '⛺', '🤝', '🎄', '📖',
  '🎉', '🙏', '🌸', '🔥', '✝️', '🕊️', '❤️', '🌿',
]

const BG_OPTIONS = [
  'from-slate-700 to-slate-800',
  'from-indigo-900 to-slate-800',
  'from-violet-900 to-slate-800',
  'from-emerald-900 to-slate-800',
  'from-orange-900 to-slate-800',
  'from-teal-900 to-slate-800',
  'from-red-900 to-slate-800',
  'from-amber-900 to-slate-800',
]

const defaultForm = {
  caption: '',
  emoji: '⛪',
  keterangan: '',
  bg: 'from-slate-700 to-slate-800',
}

const inputClass =
  'w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition'

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminGaleriPage() {
  const [items, setItems] = useLocalStorage<GaleriItem[]>('dscm_galeri', [])
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<GaleriItem | null>(null)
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

  const openEdit = (item: GaleriItem & { bg?: string }) => {
    setEditing(item)
    setForm({
      caption: item.caption,
      emoji: item.emoji,
      keterangan: item.keterangan,
      bg: item.bg ?? 'from-slate-700 to-slate-800',
    })
    setFormOpen(true)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const data = {
      id: editing?.id ?? Date.now().toString(),
      ...form,
      created_at: editing?.created_at ?? new Date().toISOString(),
    }
    if (editing) {
      setItems(prev => prev.map(i => (i.id === editing.id ? data : i)))
      flash('Foto galeri berhasil diperbarui.')
    } else {
      setItems(prev => [data, ...prev])
      flash('Foto galeri berhasil ditambahkan.')
    }
    setFormOpen(false)
    setEditing(null)
    setForm(defaultForm)
  }

  const handleDelete = (id: string) => {
    if (!confirm('Yakin ingin menghapus item galeri ini?')) return
    setItems(prev => prev.filter(i => i.id !== id))
    flash('Item galeri berhasil dihapus.')
  }

  return (
    <AppLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Galeri</h1>
            <p className="text-slate-400 text-sm mt-1">Kelola foto dan momen kegiatan gereja • {items.length} item</p>
          </div>
          <button
            onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-all hover:shadow-lg hover:shadow-indigo-500/30"
          >
            {formOpen && !editing ? 'Batal' : '+ Tambah Foto'}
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
              {editing ? 'Edit Item Galeri' : 'Tambah Item Galeri'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Emoji Picker */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Pilih Ikon / Foto Representatif</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {EMOJI_OPTIONS.map(em => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => set('emoji', em)}
                      className={`w-10 h-10 rounded-xl text-xl transition ${
                        form.emoji === em
                          ? 'bg-indigo-600 ring-2 ring-indigo-400'
                          : 'bg-slate-800 hover:bg-slate-700 border border-slate-700'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={form.emoji}
                  onChange={e => set('emoji', e.target.value)}
                  placeholder="Emoji"
                  maxLength={2}
                  className="w-24 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-center focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Background picker */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Warna Latar</label>
                <div className="flex flex-wrap gap-2">
                  {BG_OPTIONS.map(bg => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() => set('bg', bg)}
                      className={`w-8 h-8 rounded-lg bg-gradient-to-br ${bg} transition ${
                        form.bg === bg ? 'ring-2 ring-indigo-400 scale-110' : 'hover:scale-105'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Caption / Judul Foto</label>
                <input
                  type="text"
                  value={form.caption}
                  onChange={e => set('caption', e.target.value)}
                  required
                  placeholder="Ibadah Raya Minggu / Youth Camp 2026 / dll."
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Keterangan (opsional)</label>
                <input
                  type="text"
                  value={form.keterangan}
                  onChange={e => set('keterangan', e.target.value)}
                  placeholder="Keterangan tambahan tentang foto ini"
                  className={inputClass}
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
                  {editing ? 'Perbarui' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Grid */}
        {items.length === 0 ? (
          <div className="glass p-12 text-center">
            <p className="text-4xl mb-3">🖼️</p>
            <p className="text-slate-400 font-medium">Belum ada item galeri. Klik "+ Tambah Foto" untuk memulai.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {(items as (GaleriItem & { bg?: string })[]).map(item => (
              <div key={item.id} className="relative group">
                <div
                  className={`aspect-square rounded-2xl bg-gradient-to-br ${item.bg ?? 'from-slate-700 to-slate-800'} border border-slate-700 flex flex-col items-center justify-center gap-2`}
                >
                  <span className="text-4xl">{item.emoji}</span>
                  <span className="text-white text-xs font-medium px-2 text-center leading-tight">
                    {item.caption}
                  </span>
                </div>
                {/* Action overlay */}
                <div className="absolute inset-0 rounded-2xl bg-slate-900/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => openEdit(item)}
                    className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-medium transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-400 text-xs font-medium transition"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
