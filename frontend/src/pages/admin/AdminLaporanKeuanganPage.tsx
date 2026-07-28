import { useState, useEffect, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import api, { getApiError } from '@/lib/api'
import { formatRupiah } from '@/lib/utils'
import type { LaporanKeuangan } from '@/types'

const defaultForm = { judul: '', periode: '', total_pemasukan: '', total_pengeluaran: '', deskripsi: '', status: 'draft' as 'draft' | 'publish' }

export default function AdminLaporanKeuanganPage() {
  const [items, setItems] = useState<LaporanKeuangan[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<LaporanKeuangan | null>(null)
  const [form, setForm] = useState(defaultForm)
  const [successMsg, setSuccessMsg] = useState('')
  const [error, setError] = useState('')

  const loadData = async () => {
    try { const res = await api.get<LaporanKeuangan[]>('/admin/laporan-keuangan'); setItems(res.data) }
    catch { setError('Gagal memuat laporan keuangan') }
    finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])

  const flash = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000) }
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))
  const pemasukan = parseFloat(form.total_pemasukan) || 0
  const pengeluaran = parseFloat(form.total_pengeluaran) || 0
  const saldoCalc = pemasukan - pengeluaran

  const openCreate = () => { setEditing(null); setForm(defaultForm); setFormOpen(true) }
  const openEdit = (item: LaporanKeuangan) => {
    setEditing(item); setForm({ judul: item.judul, periode: item.periode, total_pemasukan: String(item.total_pemasukan), total_pengeluaran: String(item.total_pengeluaran), deskripsi: item.deskripsi || '', status: item.status }); setFormOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const body = { judul: form.judul, periode: form.periode, total_pemasukan: pemasukan, total_pengeluaran: pengeluaran, deskripsi: form.deskripsi, status: form.status }
      if (editing) { await api.put(`/admin/laporan-keuangan/${editing.id}`, body); flash('Laporan berhasil diperbarui.') }
      else { await api.post('/admin/laporan-keuangan', body); flash('Laporan berhasil ditambahkan.') }
      setFormOpen(false); setEditing(null); setForm(defaultForm); await loadData()
    } catch (err) { flash(getApiError(err, 'Gagal menyimpan laporan.')) }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus laporan ini?')) return
    try { await api.delete(`/admin/laporan-keuangan/${id}`); flash('Laporan berhasil dihapus.'); await loadData() }
    catch (err) { flash(getApiError(err, 'Gagal menghapus laporan.')) }
  }

  const togglePublish = async (item: LaporanKeuangan) => {
    try { await api.put(`/admin/laporan-keuangan/${item.id}`, { ...item, status: item.status === 'publish' ? 'draft' : 'publish' }); await loadData() }
    catch (err) { flash(getApiError(err, 'Gagal mengubah status.')) }
  }

  if (loading) return <AppLayout><div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>
  if (error && items.length === 0) return <AppLayout><div className="p-12 text-center"><p className="text-4xl mb-3">⚠️</p><p className="text-red-600 font-medium">{error}</p></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between page-header">
          <div>
            <h1>Laporan Keuangan</h1>
            <p>Transparansi keuangan gereja kepada jemaat &bull; <span className="text-emerald-600 font-semibold">{items.filter(i => i.status === 'publish').length} laporan dipublikasikan</span></p>
          </div>
          <button onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate} className="btn-admin btn-admin-primary">
            {formOpen && !editing ? 'Batal' : '+ Tambah Laporan'}
          </button>
        </div>

        {successMsg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">{successMsg}</div>}

        {formOpen && (
          <div className="glass p-6">
            <h2 className="font-display font-bold text-ink-950 text-lg mb-5">{editing ? 'Edit Laporan Keuangan' : 'Tambah Laporan Keuangan Baru'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Judul Laporan</label>
                  <input type="text" value={form.judul} onChange={e => set('judul', e.target.value)} required placeholder="Laporan Keuangan Bulan Januari 2026" className="input-admin" />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Periode</label>
                  <input type="text" value={form.periode} onChange={e => set('periode', e.target.value)} required placeholder="Januari 2026" className="input-admin" />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Total Pemasukan (Rp)</label>
                  <input type="number" value={form.total_pemasukan} onChange={e => set('total_pemasukan', e.target.value)} min="0" placeholder="0" className="input-admin" />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Total Pengeluaran (Rp)</label>
                  <input type="number" value={form.total_pengeluaran} onChange={e => set('total_pengeluaran', e.target.value)} min="0" placeholder="0" className="input-admin" />
                </div>
              </div>
              <div className={`p-4 rounded-xl border flex items-center justify-between ${saldoCalc >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
                <div>
                  <p className="text-xs text-ink-400 uppercase tracking-wider font-semibold">Saldo (otomatis)</p>
                  <p className={`text-2xl font-bold mt-0.5 font-display ${saldoCalc >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>{formatRupiah(saldoCalc)}</p>
                </div>
                <p className="text-ink-400 text-xs text-right max-w-xs">Pemasukan &minus; Pengeluaran<br /><span className="text-ink-500">{formatRupiah(pemasukan)} &minus; {formatRupiah(pengeluaran)}</span></p>
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Deskripsi / Catatan Ringkas</label>
                <textarea value={form.deskripsi} onChange={e => set('deskripsi', e.target.value)} rows={3} placeholder="Penjelasan singkat tentang laporan ini" className="input-admin" />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Status Publikasi</label>
                <select value={form.status} onChange={e => set('status', e.target.value)} className="input-admin">
                  <option value="draft">Draft &mdash; tidak ditampilkan ke jemaat</option>
                  <option value="publish">Publish &mdash; tampil di halaman jemaat</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }} className="btn-admin btn-admin-ghost flex-1">Batal</button>
                <button type="submit" className="btn-admin btn-admin-primary flex-1">{editing ? 'Perbarui Laporan' : 'Simpan Laporan'}</button>
              </div>
            </form>
          </div>
        )}

        <div className="glass overflow-hidden">
          {items.length === 0 ? (
            <div className="p-8 text-center"><p className="text-4xl mb-3">💰</p><p className="text-ink-500 font-medium">Belum ada laporan keuangan.</p></div>
          ) : (
            <table className="table-admin">
              <thead>
                <tr>
                  <th>Judul / Periode</th>
                  <th>Pemasukan</th>
                  <th>Pengeluaran</th>
                  <th>Saldo</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td><p className="font-semibold text-ink-900">{item.judul}</p><p className="text-ink-400 text-xs mt-0.5">{item.periode}</p></td>
                    <td className="font-semibold text-emerald-700">{formatRupiah(item.total_pemasukan)}</td>
                    <td className="font-semibold text-red-700">{formatRupiah(item.total_pengeluaran)}</td>
                    <td className={`font-bold font-display ${item.saldo >= 0 ? 'text-ink-900' : 'text-red-700'}`}>{formatRupiah(item.saldo)}</td>
                    <td>
                      <button onClick={() => togglePublish(item)}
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
