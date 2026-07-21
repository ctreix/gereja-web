import { useState, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import { useLocalStorage } from '@/hooks/useLocalStorage'

// ─── Types ────────────────────────────────────────────────────────────────────

interface KomisiItem {
  id: string
  nama: string
  icon: string
  deskripsi: string
  profil: string
  jadwal: string
  kegiatan: string
  created_at: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ICON_OPTIONS = ['🔥', '🌸', '🕊️', '⭐', '🎵', '❤️', '🙏', '✝️', '🌿', '🎭', '📖', '👑']

const defaultForm = {
  nama: '',
  icon: '✝️',
  deskripsi: '',
  profil: '',
  jadwal: '',
  kegiatan: '',
}

const inputClass =
  'w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition'

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminKomisiPage() {
  const [items, setItems] = useLocalStorage<KomisiItem[]>('dscm_komisi', [])
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<KomisiItem | null>(null)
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

  const openEdit = (item: KomisiItem) => {
    setEditing(item)
    setForm({
      nama: item.nama,
      icon: item.icon,
      deskripsi: item.deskripsi,
      profil: item.profil,
      jadwal: item.jadwal,
      kegiatan: item.kegiatan,
    })
    setFormOpen(true)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const data: KomisiItem = {
      id: editing?.id ?? Date.now().toString(),
      ...form,
      created_at: editing?.created_at ?? new Date().toISOString(),
    }
    if (editing) {
      setItems(prev => prev.map(i => (i.id === editing.id ? data : i)))
      flash('Komisi berhasil diperbarui.')
    } else {
      setItems(prev => [data, ...prev])
      flash('Komisi berhasil ditambahkan.')
    }
    setFormOpen(false)
    setEditing(null)
    setForm(defaultForm)
  }

  const handleDelete = (id: string) => {
    if (!confirm('Yakin ingin menghapus komisi ini?')) return
    setItems(prev => prev.filter(i => i.id !== id))
    flash('Komisi berhasil dihapus.')
  }

  return (
    <AppLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Komisi & Bidang</h1>
            <p className="text-slate-400 text-sm mt-1">
              Kelola komisi dan bidang pelayanan gereja • {items.length} komisi
            </p>
          </div>
          <button
            onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-all hover:shadow-lg hover:shadow-indigo-500/30"
          >
            {formOpen && !editing ? 'Batal' : '+ Tambah Komisi'}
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
              {editing ? 'Edit Komisi' : 'Tambah Komisi Baru'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Icon Picker */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Pilih Ikon</label>
                <div className="flex flex-wrap gap-2">
                  {ICON_OPTIONS.map(ic => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => set('icon', ic)}
                      className={`w-10 h-10 rounded-xl text-xl transition ${
                        form.icon === ic
                          ? 'bg-indigo-600 ring-2 ring-indigo-400'
                          : 'bg-slate-800 hover:bg-slate-700 border border-slate-700'
                      }`}
                    >
                      {ic}
                    </button>
                  ))}
                  <input
                    type="text"
                    value={form.icon}
                    onChange={e => set('icon', e.target.value)}
                    placeholder="Emoji"
                    maxLength={2}
                    className="w-24 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-center focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Nama Komisi</label>
                <input
                  type="text"
                  value={form.nama}
                  onChange={e => set('nama', e.target.value)}
                  required
                  placeholder="Komisi Pemuda / Tim Musik / dll."
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Deskripsi Singkat</label>
                <textarea
                  value={form.deskripsi}
                  onChange={e => set('deskripsi', e.target.value)}
                  rows={2}
                  placeholder="Deskripsi singkat yang tampil di landing page..."
                  className={inputClass}
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Profil Lengkap</label>
                <textarea
                  value={form.profil}
                  onChange={e => set('profil', e.target.value)}
                  rows={3}
                  placeholder="Profil lengkap komisi yang tampil di modal detail..."
                  className={inputClass}
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Jadwal Pelayanan
                </label>
                <textarea
                  value={form.jadwal}
                  onChange={e => set('jadwal', e.target.value)}
                  rows={2}
                  placeholder="Jumat 18:30 - Ibadah Pemuda&#10;Sabtu 09:00 - Cell Group"
                  className={inputClass}
                  style={{ resize: 'vertical' }}
                />
                <p className="text-xs text-slate-600 mt-1">Satu jadwal per baris</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Program & Kegiatan
                </label>
                <textarea
                  value={form.kegiatan}
                  onChange={e => set('kegiatan', e.target.value)}
                  rows={2}
                  placeholder="Youth Camp Tahunan&#10;Bakti Sosial&#10;Workshop Musik"
                  className={inputClass}
                  style={{ resize: 'vertical' }}
                />
                <p className="text-xs text-slate-600 mt-1">Satu kegiatan per baris</p>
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
                  {editing ? 'Perbarui Komisi' : 'Simpan Komisi'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Grid Cards */}
        {items.length === 0 ? (
          <div className="glass p-12 text-center">
            <p className="text-4xl mb-3">🏛️</p>
            <p className="text-slate-400 font-medium">Belum ada komisi. Klik "+ Tambah Komisi" untuk memulai.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map(item => (
              <div key={item.id} className="glass p-6">
                <div className="flex items-start justify-between mb-4">
                  <span className="text-4xl">{item.icon}</span>
                  <div className="flex gap-1.5">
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
                  </div>
                </div>
                <h3 className="font-bold text-white text-lg mb-2">{item.nama}</h3>
                <p className="text-slate-400 text-sm leading-relaxed line-clamp-2">{item.deskripsi}</p>
                {item.jadwal && (
                  <p className="text-slate-600 text-xs mt-3">
                    📅 {item.jadwal.split('\n').filter(Boolean).length} jadwal
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
