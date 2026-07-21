import { useState, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import { useLocalStorage } from '@/hooks/useLocalStorage'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LaporanKeuangan {
  id: string
  judul: string
  periode: string
  total_pemasukan: number
  total_pengeluaran: number
  saldo: number
  deskripsi: string
  pdf_link: string
  status: 'draft' | 'publish'
  created_at: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const formatRupiah = (val: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val)

const defaultForm = {
  judul: '',
  periode: '',
  total_pemasukan: '',
  total_pengeluaran: '',
  deskripsi: '',
  pdf_link: '',
  status: 'draft' as 'draft' | 'publish',
}

const inputClass =
  'w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition'

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminLaporanKeuanganPage() {
  const [items, setItems] = useLocalStorage<LaporanKeuangan[]>('dscm_laporan_keuangan', [])
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<LaporanKeuangan | null>(null)
  const [form, setForm] = useState(defaultForm)
  const [successMsg, setSuccessMsg] = useState('')

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const pemasukan = parseFloat(form.total_pemasukan) || 0
  const pengeluaran = parseFloat(form.total_pengeluaran) || 0
  const saldoCalc = pemasukan - pengeluaran

  const flash = (msg: string) => {
    setSuccessMsg(msg)
    setTimeout(() => setSuccessMsg(''), 3000)
  }

  const openCreate = () => {
    setEditing(null)
    setForm(defaultForm)
    setFormOpen(true)
  }

  const openEdit = (item: LaporanKeuangan) => {
    setEditing(item)
    setForm({
      judul: item.judul,
      periode: item.periode,
      total_pemasukan: String(item.total_pemasukan),
      total_pengeluaran: String(item.total_pengeluaran),
      deskripsi: item.deskripsi,
      pdf_link: item.pdf_link,
      status: item.status,
    })
    setFormOpen(true)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const data: LaporanKeuangan = {
      id: editing?.id ?? Date.now().toString(),
      judul: form.judul,
      periode: form.periode,
      total_pemasukan: pemasukan,
      total_pengeluaran: pengeluaran,
      saldo: saldoCalc,
      deskripsi: form.deskripsi,
      pdf_link: form.pdf_link,
      status: form.status,
      created_at: editing?.created_at ?? new Date().toISOString(),
    }
    if (editing) {
      setItems(prev => prev.map(i => (i.id === editing.id ? data : i)))
      flash('Laporan berhasil diperbarui.')
    } else {
      setItems(prev => [data, ...prev])
      flash('Laporan berhasil ditambahkan.')
    }
    setFormOpen(false)
    setEditing(null)
    setForm(defaultForm)
  }

  const handleDelete = (id: string) => {
    if (!confirm('Yakin ingin menghapus laporan ini?')) return
    setItems(prev => prev.filter(i => i.id !== id))
    flash('Laporan berhasil dihapus.')
  }

  const togglePublish = (id: string) => {
    setItems(prev =>
      prev.map(i =>
        i.id === id ? { ...i, status: i.status === 'publish' ? 'draft' : 'publish' } : i
      )
    )
  }

  const publishedCount = items.filter(i => i.status === 'publish').length

  return (
    <AppLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Laporan Keuangan</h1>
            <p className="text-slate-400 text-sm mt-1">
              Transparansi keuangan gereja kepada jemaat •{' '}
              <span className="text-emerald-400">{publishedCount} laporan dipublikasikan</span>
            </p>
          </div>
          <button
            onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/30"
          >
            {formOpen && !editing ? 'Batal' : '+ Tambah Laporan'}
          </button>
        </div>

        {/* Success Message */}
        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
            {successMsg}
          </div>
        )}

        {/* Form Panel */}
        {formOpen && (
          <div className="glass p-6">
            <h2 className="text-lg font-semibold text-white mb-5">
              {editing ? 'Edit Laporan Keuangan' : 'Tambah Laporan Keuangan Baru'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Judul Laporan</label>
                  <input
                    type="text"
                    value={form.judul}
                    onChange={e => set('judul', e.target.value)}
                    required
                    placeholder="Laporan Keuangan Bulan Januari 2026"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Periode</label>
                  <input
                    type="text"
                    value={form.periode}
                    onChange={e => set('periode', e.target.value)}
                    required
                    placeholder="Januari 2026  /  Triwulan I 2026"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    Total Pemasukan (Rp)
                  </label>
                  <input
                    type="number"
                    value={form.total_pemasukan}
                    onChange={e => set('total_pemasukan', e.target.value)}
                    min="0"
                    step="1"
                    placeholder="0"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    Total Pengeluaran (Rp)
                  </label>
                  <input
                    type="number"
                    value={form.total_pengeluaran}
                    onChange={e => set('total_pengeluaran', e.target.value)}
                    min="0"
                    step="1"
                    placeholder="0"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Saldo Preview — auto-kalkulasi */}
              <div
                className={`p-4 rounded-xl border flex items-center justify-between ${
                  saldoCalc >= 0
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-red-500/10 border-red-500/30'
                }`}
              >
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">Saldo (otomatis)</p>
                  <p className={`text-2xl font-bold mt-0.5 ${saldoCalc >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {formatRupiah(saldoCalc)}
                  </p>
                </div>
                <p className="text-slate-500 text-xs text-right max-w-xs">
                  Pemasukan − Pengeluaran<br />
                  <span className="text-slate-600">{formatRupiah(pemasukan)} − {formatRupiah(pengeluaran)}</span>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Deskripsi / Catatan Ringkas
                </label>
                <textarea
                  value={form.deskripsi}
                  onChange={e => set('deskripsi', e.target.value)}
                  rows={3}
                  placeholder="Penjelasan singkat tentang laporan ini, sumber pemasukan utama, dll."
                  className={inputClass}
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Link PDF Laporan</label>
                  <input
                    type="text"
                    value={form.pdf_link}
                    onChange={e => set('pdf_link', e.target.value)}
                    placeholder="https://drive.google.com/file/..."
                    className={inputClass}
                  />
                  <p className="text-xs text-slate-600 mt-1">
                    URL file PDF (Google Drive, Dropbox, dll.)
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Status Publikasi</label>
                  <select
                    value={form.status}
                    onChange={e => set('status', e.target.value)}
                    className={inputClass}
                  >
                    <option value="draft">Draft — tidak ditampilkan ke jemaat</option>
                    <option value="publish">Publish — tampil di halaman jemaat</option>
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
                  {editing ? 'Perbarui Laporan' : 'Simpan Laporan'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Table */}
        <div className="glass overflow-hidden">
          {items.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-4xl mb-3">💰</p>
              <p className="text-slate-400 font-medium">Belum ada laporan keuangan.</p>
              <p className="text-slate-600 text-sm mt-1">
                Klik "+ Tambah Laporan" untuk membuat laporan keuangan pertama.
              </p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Judul / Periode</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Pemasukan</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Pengeluaran</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Saldo</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">PDF</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Status</th>
                  <th className="text-right px-6 py-4 text-slate-400 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {items.map(item => (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition">
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{item.judul}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{item.periode}</p>
                    </td>
                    <td className="px-6 py-4 text-emerald-400 font-medium">
                      {formatRupiah(item.total_pemasukan)}
                    </td>
                    <td className="px-6 py-4 text-red-400 font-medium">
                      {formatRupiah(item.total_pengeluaran)}
                    </td>
                    <td className={`px-6 py-4 font-bold ${item.saldo >= 0 ? 'text-white' : 'text-red-400'}`}>
                      {formatRupiah(item.saldo)}
                    </td>
                    <td className="px-6 py-4">
                      {item.pdf_link ? (
                        <a
                          href={item.pdf_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-400 hover:text-indigo-300 text-xs underline underline-offset-2"
                        >
                          Lihat PDF
                        </a>
                      ) : (
                        <span className="text-slate-600 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => togglePublish(item.id)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                          item.status === 'publish'
                            ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                            : 'bg-slate-700 text-slate-400 hover:bg-slate-600 hover:text-white'
                        }`}
                        title="Klik untuk toggle status"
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
