import { useState, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import { useLocalStorage } from '@/hooks/useLocalStorage'

// ─── Types ────────────────────────────────────────────────────────────────────

interface JemaatData {
  id: string
  nama: string
  email: string
  telepon: string
  alamat: string
  status: 'aktif' | 'tidak_aktif'
  tanggal_bergabung: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const defaultForm = {
  nama: '',
  email: '',
  telepon: '',
  alamat: '',
  status: 'aktif' as 'aktif' | 'tidak_aktif',
  tanggal_bergabung: new Date().toISOString().slice(0, 10),
}

const inputClass =
  'w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition'

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminJemaatPage() {
  const [items, setItems] = useLocalStorage<JemaatData[]>('dscm_jemaat_data', [])
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<JemaatData | null>(null)
  const [form, setForm] = useState(defaultForm)
  const [successMsg, setSuccessMsg] = useState('')
  const [search, setSearch] = useState('')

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

  const openEdit = (item: JemaatData) => {
    setEditing(item)
    setForm({
      nama: item.nama,
      email: item.email,
      telepon: item.telepon,
      alamat: item.alamat,
      status: item.status,
      tanggal_bergabung: item.tanggal_bergabung,
    })
    setFormOpen(true)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const data: JemaatData = {
      id: editing?.id ?? Date.now().toString(),
      ...form,
    }
    if (editing) {
      setItems(prev => prev.map(i => (i.id === editing.id ? data : i)))
      flash('Data jemaat berhasil diperbarui.')
    } else {
      setItems(prev => [data, ...prev])
      flash('Data jemaat berhasil ditambahkan.')
    }
    setFormOpen(false)
    setEditing(null)
    setForm(defaultForm)
  }

  const handleDelete = (id: string) => {
    if (!confirm('Yakin ingin menghapus data jemaat ini?')) return
    setItems(prev => prev.filter(i => i.id !== id))
    flash('Data jemaat berhasil dihapus.')
  }

  const filtered = items.filter(
    i =>
      i.nama.toLowerCase().includes(search.toLowerCase()) ||
      i.email.toLowerCase().includes(search.toLowerCase()) ||
      i.telepon.includes(search)
  )

  const aktifCount = items.filter(i => i.status === 'aktif').length

  return (
    <AppLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Data Jemaat</h1>
            <p className="text-slate-400 text-sm mt-1">
              {items.length} jemaat terdaftar •{' '}
              <span className="text-emerald-400">{aktifCount} aktif</span>
            </p>
          </div>
          <button
            onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/30"
          >
            {formOpen && !editing ? 'Batal' : '+ Tambah Jemaat'}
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
              {editing ? 'Edit Data Jemaat' : 'Tambah Jemaat Baru'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Nama Lengkap</label>
                  <input
                    type="text"
                    value={form.nama}
                    onChange={e => set('nama', e.target.value)}
                    required
                    placeholder="Nama lengkap jemaat"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => set('email', e.target.value)}
                    placeholder="email@contoh.com"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">No. Telepon</label>
                  <input
                    type="tel"
                    value={form.telepon}
                    onChange={e => set('telepon', e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Tanggal Bergabung</label>
                  <input
                    type="date"
                    value={form.tanggal_bergabung}
                    onChange={e => set('tanggal_bergabung', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Alamat</label>
                  <input
                    type="text"
                    value={form.alamat}
                    onChange={e => set('alamat', e.target.value)}
                    placeholder="Jl. Contoh No. 1, Batu"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Status Keanggotaan</label>
                  <select
                    value={form.status}
                    onChange={e => set('status', e.target.value)}
                    className={inputClass}
                  >
                    <option value="aktif">Aktif</option>
                    <option value="tidak_aktif">Tidak Aktif</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setFormOpen(false); setEditing(null) }}
                  className="flex-1 py-3 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 font-medium transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition"
                >
                  {editing ? 'Perbarui Data' : 'Simpan Data'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Cari nama, email, atau telepon..."
          className={inputClass + ' max-w-md'}
        />

        {/* Table */}
        <div className="glass overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-4xl mb-3">👥</p>
              <p className="text-slate-400 font-medium">
                {items.length === 0 ? 'Belum ada data jemaat.' : 'Tidak ada hasil pencarian.'}
              </p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Nama</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Email</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Telepon</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Bergabung</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Status</th>
                  <th className="text-right px-6 py-4 text-slate-400 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(item => (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition">
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{item.nama}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{item.alamat || '—'}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-300">{item.email || '—'}</td>
                    <td className="px-6 py-4 text-slate-300">{item.telepon || '—'}</td>
                    <td className="px-6 py-4 text-slate-400">
                      {item.tanggal_bergabung
                        ? new Date(item.tanggal_bergabung).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          item.status === 'aktif'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-slate-700 text-slate-400'
                        }`}
                      >
                        {item.status === 'aktif' ? 'Aktif' : 'Tidak Aktif'}
                      </span>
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
