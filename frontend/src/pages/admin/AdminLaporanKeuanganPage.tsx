import { useState, useEffect, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import api, { getApiError } from '@/lib/api'
import { formatRupiah } from '@/lib/utils'
import type { LaporanKeuangan } from '@/types'

const KATEGORI_PEMASUKAN = [
  { value: 'persembahan', label: 'Persembahan' },
  { value: 'perpuluhan', label: 'Perpuluhan' },
  { value: 'donasi', label: 'Donasi' },
  { value: 'lainnya', label: 'Lain-lain' },
]

const KATEGORI_PENGELUARAN = [
  { value: 'operasional', label: 'Operasional' },
  { value: 'listrik', label: 'Listrik' },
  { value: 'air', label: 'Air' },
  { value: 'kegiatan', label: 'Kegiatan' },
  { value: 'misi', label: 'Misi' },
  { value: 'sosial', label: 'Sosial' },
  { value: 'pemeliharaan', label: 'Pemeliharaan' },
  { value: 'lainnya', label: 'Lain-lain' },
]

const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

interface RincianForm {
  id?: number
  jenis: 'pemasukan' | 'pengeluaran'
  kategori: string
  deskripsi: string
  jumlah: string
}

const defaultForm = {
  judul: '', periode: '', bulan: new Date().getMonth() + 1, tahun: new Date().getFullYear(),
  saldo_awal: '', deskripsi: '', status: 'draft' as 'draft' | 'publish',
  rincian: [] as RincianForm[],
}

export default function AdminLaporanKeuanganPage() {
  const [items, setItems] = useState<LaporanKeuangan[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<LaporanKeuangan | null>(null)
  const [form, setForm] = useState(defaultForm)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const loadData = async () => {
    try { const res = await api.get<LaporanKeuangan[]>('/admin/laporan-keuangan'); setItems(res.data) }
    catch {
      setErrorMsg('Gagal memuat data laporan keuangan.')
      if (import.meta.env.DEV) console.error('Gagal memuat laporan keuangan')
    }
    finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])

  const flash = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000) }
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  // Hitung total dari rincian
  const totalPemasukan = form.rincian.filter(r => r.jenis === 'pemasukan').reduce((s, r) => s + (parseFloat(r.jumlah) || 0), 0)
  const totalPengeluaran = form.rincian.filter(r => r.jenis === 'pengeluaran').reduce((s, r) => s + (parseFloat(r.jumlah) || 0), 0)
  const saldoAwal = parseFloat(form.saldo_awal) || 0
  const saldoCalc = saldoAwal + totalPemasukan - totalPengeluaran

  const openCreate = () => {
    setEditing(null)
    setForm({
      ...defaultForm,
      bulan: new Date().getMonth() + 1,
      tahun: new Date().getFullYear(),
      periode: `${NAMA_BULAN[new Date().getMonth()]} ${new Date().getFullYear()}`,
    })
    setFormOpen(true)
  }

  const openEdit = (item: LaporanKeuangan) => {
    const rincian: RincianForm[] = (item.rincian || []).map(r => ({
      id: r.id,
      jenis: r.jenis,
      kategori: r.kategori,
      deskripsi: r.deskripsi || '',
      jumlah: String(r.jumlah),
    }))
    setEditing(item)
    setForm({
      judul: item.judul,
      periode: item.periode,
      bulan: item.bulan || new Date().getMonth() + 1,
      tahun: item.tahun || new Date().getFullYear(),
      saldo_awal: String(item.saldo_awal || 0),
      deskripsi: item.deskripsi || '',
      status: item.status,
      rincian,
    })
    setFormOpen(true)
  }

  // ── Rincian handlers ──────────────────────────────────────────────────
  const addRincian = (jenis: 'pemasukan' | 'pengeluaran') => {
    const defaultKat = jenis === 'pemasukan' ? 'persembahan' : 'operasional'
    setForm(f => ({
      ...f,
      rincian: [...f.rincian, { jenis, kategori: defaultKat, deskripsi: '', jumlah: '' }],
    }))
  }

  const updateRincian = (index: number, field: string, value: any) => {
    setForm(f => {
      const rincian = [...f.rincian]
      rincian[index] = { ...rincian[index], [field]: value }
      return { ...f, rincian }
    })
  }

  const removeRincian = (index: number) => {
    setForm(f => ({ ...f, rincian: f.rincian.filter((_, i) => i !== index) }))
  }

  // ── Submit ──────────────────────────────────────────────────────────────
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const body = {
        judul: form.judul,
        periode: form.periode,
        bulan: form.bulan,
        tahun: form.tahun,
        saldo_awal: saldoAwal,
        deskripsi: form.deskripsi,
        status: form.status,
        rincian: form.rincian.map(r => ({
          id: r.id,
          jenis: r.jenis,
          kategori: r.kategori,
          deskripsi: r.deskripsi,
          jumlah: parseFloat(r.jumlah) || 0,
        })),
      }

      if (editing) {
        await api.put(`/admin/laporan-keuangan/${editing.id}`, body)
        flash('Laporan berhasil diperbarui.')
      } else {
        await api.post('/admin/laporan-keuangan', body)
        flash('Laporan berhasil ditambahkan.')
      }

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

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between page-header">
          <div>
            <h1>Laporan Keuangan</h1>
            <p>Transparansi keuangan gereja &bull; <span className="text-gold-600 font-semibold">{items.filter(i => i.status === 'publish').length} laporan dipublikasikan</span></p>
          </div>
          <button onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate} className="btn-admin btn-admin-primary">
            {formOpen && !editing ? 'Batal' : '+ Tambah Laporan'}
          </button>
        </div>

        {successMsg && <div className="p-3 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 text-sm">{successMsg}</div>}
        {errorMsg && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{errorMsg}</div>}

        {formOpen && (
          <div className="glass p-6">
            <h2 className="font-display font-bold text-ink-950 text-lg mb-5">
              {editing ? 'Edit Laporan Keuangan' : 'Tambah Laporan Keuangan Baru'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5 max-w-4xl">
              {/* Informasi Dasar */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Judul Laporan</label>
                  <input type="text" value={form.judul} onChange={e => set('judul', e.target.value)} required
                    placeholder="Laporan Keuangan Bulanan" className="input-admin" />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Periode (teks)</label>
                  <input type="text" value={form.periode} onChange={e => set('periode', e.target.value)} required
                    placeholder="Januari 2026" className="input-admin" />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Saldo Awal (Rp)</label>
                  <input type="number" value={form.saldo_awal} onChange={e => set('saldo_awal', e.target.value)} min="0"
                    placeholder="0" className="input-admin" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Bulan</label>
                  <select value={form.bulan} onChange={e => set('bulan', parseInt(e.target.value))} className="input-admin">
                    {NAMA_BULAN.map((nama, i) => <option key={i + 1} value={i + 1}>{nama}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Tahun</label>
                  <input type="number" value={form.tahun} onChange={e => set('tahun', parseInt(e.target.value) || new Date().getFullYear())}
                    min={2020} max={2099} className="input-admin" />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Status</label>
                  <select value={form.status} onChange={e => set('status', e.target.value)} className="input-admin">
                    <option value="draft">Draft</option>
                    <option value="publish">Publish</option>
                  </select>
                </div>
              </div>

              {/* Rincian Pemasukan */}
              <div className="border border-ivory-200 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold text-ink-950">Pemasukan</h3>
                  <button type="button" onClick={() => addRincian('pemasukan')}
                    className="btn-admin btn-admin-sm bg-green-600 text-white hover:bg-green-500 rounded-xl px-3 py-1.5 text-xs font-bold">
                    + Tambah
                  </button>
                </div>
                {form.rincian.filter(r => r.jenis === 'pemasukan').length === 0 ? (
                  <p className="text-ink-400 text-xs text-center py-4">Belum ada rincian pemasukan. Klik "+ Tambah" untuk menambah.</p>
                ) : (
                  <div className="space-y-2">
                    {form.rincian.map((r, i) => r.jenis === 'pemasukan' && (
                      <RincianRow key={i} rincian={r} index={i} onUpdate={updateRincian} onRemove={removeRincian}
                        kategoriOptions={KATEGORI_PEMASUKAN} />
                    ))}
                  </div>
                )}
                <div className="mt-3 pt-3 border-t border-ivory-200 flex justify-between items-center">
                  <span className="text-xs font-semibold text-ink-500">Subtotal Pemasukan</span>
                  <span className="font-display font-bold text-green-700">{formatRupiah(totalPemasukan)}</span>
                </div>
              </div>

              {/* Rincian Pengeluaran */}
              <div className="border border-ivory-200 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold text-ink-950">Pengeluaran</h3>
                  <button type="button" onClick={() => addRincian('pengeluaran')}
                    className="btn-admin btn-admin-sm bg-red-600 text-white hover:bg-red-500 rounded-xl px-3 py-1.5 text-xs font-bold">
                    + Tambah
                  </button>
                </div>
                {form.rincian.filter(r => r.jenis === 'pengeluaran').length === 0 ? (
                  <p className="text-ink-400 text-xs text-center py-4">Belum ada rincian pengeluaran. Klik "+ Tambah" untuk menambah.</p>
                ) : (
                  <div className="space-y-2">
                    {form.rincian.map((r, i) => r.jenis === 'pengeluaran' && (
                      <RincianRow key={i} rincian={r} index={i} onUpdate={updateRincian} onRemove={removeRincian}
                        kategoriOptions={KATEGORI_PENGELUARAN} />
                    ))}
                  </div>
                )}
                <div className="mt-3 pt-3 border-t border-ivory-200 flex justify-between items-center">
                  <span className="text-xs font-semibold text-ink-500">Subtotal Pengeluaran</span>
                  <span className="font-display font-bold text-red-700">{formatRupiah(totalPengeluaran)}</span>
                </div>
              </div>

              {/* Saldo Summary */}
              <div className={`p-5 rounded-2xl border ${saldoCalc >= 0 ? 'bg-gold-50 border-gold-200' : 'bg-red-50 border-red-200'}`}>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
                  <div>
                    <p className="text-[10px] text-ink-400 uppercase tracking-wider font-semibold">Saldo Awal</p>
                    <p className="font-display font-bold text-ink-950 text-lg mt-1">{formatRupiah(saldoAwal)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-ink-400 uppercase tracking-wider font-semibold">+ Pemasukan</p>
                    <p className="font-display font-bold text-green-700 text-lg mt-1">{formatRupiah(totalPemasukan)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-ink-400 uppercase tracking-wider font-semibold">− Pengeluaran</p>
                    <p className="font-display font-bold text-red-700 text-lg mt-1">{formatRupiah(totalPengeluaran)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-ink-400 uppercase tracking-wider font-semibold">Saldo Akhir</p>
                    <p className={`font-display font-bold text-lg mt-1 ${saldoCalc >= 0 ? 'text-gold-700' : 'text-red-700'}`}>
                      {formatRupiah(saldoCalc)}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Deskripsi / Catatan</label>
                <textarea value={form.deskripsi} onChange={e => set('deskripsi', e.target.value)} rows={2}
                  placeholder="Catatan ringkas tentang laporan ini" className="input-admin" />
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
                  <th>Periode</th>
                  <th>Pemasukan</th>
                  <th>Pengeluaran</th>
                  <th>Saldo Akhir</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td><p className="font-semibold text-ink-900">{item.periode}</p><p className="text-ink-400 text-xs mt-0.5">{item.judul}</p></td>
                    <td className="font-semibold text-green-700">{formatRupiah(item.total_pemasukan)}</td>
                    <td className="font-semibold text-red-600">{formatRupiah(item.total_pengeluaran)}</td>
                    <td className={`font-bold font-display ${(item.saldo) >= 0 ? 'text-ink-900' : 'text-red-700'}`}>{formatRupiah(item.saldo)}</td>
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

// ─── Rincian Row Component ───────────────────────────────────────────────

function RincianRow({
  rincian, index, onUpdate, onRemove, kategoriOptions,
}: {
  rincian: { id?: number; jenis: string; kategori: string; deskripsi: string; jumlah: string }
  index: number
  onUpdate: (i: number, field: string, value: any) => void
  onRemove: (i: number) => void
  kategoriOptions: { value: string; label: string }[]
}) {
  return (
    <div className="flex items-center gap-3 bg-white rounded-xl p-3 border border-ivory-200">
      <select value={rincian.kategori} onChange={e => onUpdate(index, 'kategori', e.target.value)}
        className="input-admin !w-36 !py-1.5 text-sm shrink-0">
        {kategoriOptions.map(k => <option key={k.value} value={k.value}>{k.label}</option>)}
      </select>
      <input type="text" value={rincian.deskripsi} onChange={e => onUpdate(index, 'deskripsi', e.target.value)}
        placeholder="Deskripsi (opsional)" className="input-admin !py-1.5 text-sm flex-1 min-w-0" />
      <div className="flex items-center gap-1 shrink-0">
        <span className="text-xs text-ink-400 font-medium">Rp</span>
        <input type="number" value={rincian.jumlah} onChange={e => onUpdate(index, 'jumlah', e.target.value)}
          min="0" placeholder="0" className="input-admin !w-28 !py-1.5 text-sm text-right" />
      </div>
      <button type="button" onClick={() => onRemove(index)}
        className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center transition shrink-0"
        title="Hapus">
        ✕
      </button>
    </div>
  )
}
