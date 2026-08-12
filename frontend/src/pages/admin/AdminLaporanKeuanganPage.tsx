import { useState, useEffect, useMemo, type FormEvent } from 'react'
import { Wallet } from 'lucide-react'
import AppLayout from '@/components/AppLayout'
import api, { getApiError } from '@/lib/api'
import { formatRupiah } from '@/lib/utils'
import MoneyInput from '@/components/MoneyInput'
import SurplusBadge from '@/components/SurplusBadge'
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
  bulan: new Date().getMonth() + 1,
  tahun: new Date().getFullYear(),
  deskripsi: '',
  status: 'draft' as 'draft' | 'publish',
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
  // Error validasi per-field dari respons 422 server (mis. bulan → duplikat periode)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  const loadData = async () => {
    try { const res = await api.get<LaporanKeuangan[]>('/admin/laporan-keuangan'); setItems(res.data); setErrorMsg('') }
    catch {
      setErrorMsg('Gagal memuat data laporan keuangan.')
      setTimeout(() => setErrorMsg(''), 5000)
      if (import.meta.env.DEV) console.error('Gagal memuat laporan keuangan')
    }
    finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])

  const flash = (msg: string) => { setSuccessMsg(msg); setErrorMsg(''); setTimeout(() => setSuccessMsg(''), 3000) }
  const clearFieldErrors = () => setFieldErrors({})
  const clearRincianErrors = () => {
    setFieldErrors(fe => {
      const keys = Object.keys(fe).filter(k => k.startsWith('rincian'))
      if (keys.length === 0) return fe
      const next = { ...fe }
      keys.forEach(k => delete next[k])
      return next
    })
  }
  const fieldErr = (key: string) => fieldErrors[key]?.[0]
  const set = (k: string, v: any) => {
    // Hapus error validasi field yang sedang diubah (termasuk rincian.* turunannya)
    setFieldErrors(fe => {
      if (!fe[k]) return fe
      const next = { ...fe }
      Object.keys(next).forEach(key => { if (key === k || key.startsWith(`${k}.`)) delete next[key] })
      return next
    })
    setForm(f => ({ ...f, [k]: v }))
  }

  // ── Periode & judul dihasilkan otomatis dari Bulan + Tahun ────────────
  const periodeAuto = `${NAMA_BULAN[(form.bulan - 1) % 12]} ${form.tahun}`
  const judulAuto = `Laporan Keuangan ${periodeAuto}`

  // Hitung total dari rincian
  const totalPemasukan = form.rincian.filter(r => r.jenis === 'pemasukan').reduce((s, r) => s + (parseFloat(r.jumlah) || 0), 0)
  const totalPengeluaran = form.rincian.filter(r => r.jenis === 'pengeluaran').reduce((s, r) => s + (parseFloat(r.jumlah) || 0), 0)
  const selisih = totalPemasukan - totalPengeluaran
  const isSurplus = selisih >= 0

  // Error validasi rincian dari server (keys seperti rincian.0.jumlah)
  const rincianErrors: string[] = Object.entries(fieldErrors)
    .filter(([k]) => k.startsWith('rincian'))
    .map(([, v]) => v[0] as string)

  // ── Validasi: tidak boleh dua laporan pada Bulan + Tahun yang sama ────
  const duplicateExists = items.some(i =>
    i.id !== editing?.id && i.bulan === form.bulan && i.tahun === form.tahun,
  )

  const tahunOptions = useMemo(() => {
    const years = items.map(i => i.tahun).filter((y): y is number => !!y)
    const min = Math.min(new Date().getFullYear(), ...years)
    const max = new Date().getFullYear() + 1
    const arr: number[] = []
    for (let y = max; y >= Math.min(min, max - 10); y--) arr.push(y)
    return arr
  }, [items])

  const openCreate = () => {
    setEditing(null)
    clearFieldErrors()
    setForm({ ...defaultForm, bulan: new Date().getMonth() + 1, tahun: new Date().getFullYear() })
    setFormOpen(true)
  }

  const openEdit = (item: LaporanKeuangan) => {
    const rincian: RincianForm[] = (item.rincian || []).map(r => ({
      id: r.id,
      jenis: r.jenis,
      kategori: r.kategori,
      deskripsi: r.deskripsi || '',
      jumlah: String(Math.round(Number(r.jumlah) || 0)),
    }))
    setEditing(item)
    clearFieldErrors()
    setForm({
      bulan: item.bulan || new Date().getMonth() + 1,
      tahun: item.tahun || new Date().getFullYear(),
      deskripsi: item.deskripsi || '',
      status: item.status,
      rincian,
    })
    setFormOpen(true)
  }

  // ── Rincian handlers ──────────────────────────────────────────────────
  const addRincian = (jenis: 'pemasukan' | 'pengeluaran') => {
    clearRincianErrors()
    const defaultKat = jenis === 'pemasukan' ? 'persembahan' : 'operasional'
    setForm(f => ({
      ...f,
      rincian: [...f.rincian, { jenis, kategori: defaultKat, deskripsi: '', jumlah: '' }],
    }))
  }

  const updateRincian = (index: number, field: string, value: any) => {
    clearRincianErrors()
    setForm(f => {
      const rincian = [...f.rincian]
      rincian[index] = { ...rincian[index], [field]: value }
      return { ...f, rincian }
    })
  }

  const removeRincian = (index: number) => {
    clearRincianErrors()
    setForm(f => ({ ...f, rincian: f.rincian.filter((_, i) => i !== index) }))
  }

  // ── Submit ──────────────────────────────────────────────────────────────
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (duplicateExists) {
      setErrorMsg(`Laporan ${periodeAuto} sudah tersedia. Pilih bulan atau tahun lain.`)
      setTimeout(() => setErrorMsg(''), 5000)
      return
    }
    try {
      const body = {
        judul: judulAuto,
        periode: periodeAuto,
        bulan: form.bulan,
        tahun: form.tahun,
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

      setFormOpen(false); setEditing(null); setForm(defaultForm); clearFieldErrors(); await loadData()
    } catch (err) {
      // Tampilkan error validasi 422 per-field (pesan jelas dari server, mis. duplikat periode)
      const axiosErr = err as { response?: { data?: { errors?: Record<string, string[]> } } }
      if (axiosErr.response?.data?.errors) setFieldErrors(axiosErr.response.data.errors)
      setErrorMsg(getApiError(err, 'Gagal menyimpan laporan.'))
      setTimeout(() => setErrorMsg(''), 8000)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus laporan ini?')) return
    try { await api.delete(`/admin/laporan-keuangan/${id}`); flash('Laporan berhasil dihapus.'); await loadData() }
    catch (err) { flash(getApiError(err, 'Gagal menghapus laporan.')) }
  }

  const togglePublish = async (item: LaporanKeuangan) => {
    try {
      await api.put(`/admin/laporan-keuangan/${item.id}`, {
        judul: item.judul, periode: item.periode, bulan: item.bulan, tahun: item.tahun,
        deskripsi: item.deskripsi, status: item.status === 'publish' ? 'draft' : 'publish',
        rincian: (item.rincian || []).map(r => ({
          id: r.id, jenis: r.jenis, kategori: r.kategori, deskripsi: r.deskripsi, jumlah: Number(r.jumlah) || 0,
        })),
      })
      await loadData()
    }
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

            {duplicateExists && (
              <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                Laporan <strong>{periodeAuto}</strong> sudah tersedia. Pilih bulan atau tahun lain agar tidak terjadi duplikasi.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 max-w-4xl">
              {/* Periode — Bulan + Tahun saja; judul & periode teks dibuat otomatis */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Bulan</label>
                  <select value={form.bulan} onChange={e => set('bulan', parseInt(e.target.value))}
                    className={`input-admin ${fieldErr('bulan') ? '!border-red-400' : ''}`}>
                    {NAMA_BULAN.map((nama, i) => <option key={i + 1} value={i + 1}>{nama}</option>)}
                  </select>
                  {fieldErr('bulan') && <p className="text-red-600 text-xs mt-1.5">{fieldErr('bulan')}</p>}
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Tahun</label>
                  <select value={form.tahun} onChange={e => set('tahun', parseInt(e.target.value))}
                    className={`input-admin ${fieldErr('tahun') ? '!border-red-400' : ''}`}>
                    {tahunOptions.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                  {fieldErr('tahun') && <p className="text-red-600 text-xs mt-1.5">{fieldErr('tahun')}</p>}
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Status</label>
                  <select value={form.status} onChange={e => set('status', e.target.value)}
                    className={`input-admin ${fieldErr('status') ? '!border-red-400' : ''}`}>
                    <option value="draft">Draft</option>
                    <option value="publish">Publish</option>
                  </select>
                  {fieldErr('status') && <p className="text-red-600 text-xs mt-1.5">{fieldErr('status')}</p>}
                </div>
              </div>

              <p className="text-xs text-ink-500 -mt-2">
                Judul &amp; periode dibuat otomatis: <strong className="text-gold-700">{judulAuto}</strong>
              </p>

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
                  <span className="font-sans font-semibold text-[16px] sm:text-[17px] lg:text-[18px] text-green-700 tabular-nums leading-none">{formatRupiah(totalPemasukan)}</span>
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
                  <span className="font-sans font-semibold text-[16px] sm:text-[17px] lg:text-[18px] text-red-700 tabular-nums leading-none">{formatRupiah(totalPengeluaran)}</span>
                </div>
              </div>

              {/* Ringkasan — Surplus / Defisit bulan ini */}
              <div className={`p-5 rounded-2xl border ${isSurplus ? 'bg-green-50/60 border-green-200' : 'bg-red-50/60 border-red-200'}`}>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-[11px] text-ink-500 font-medium">Total Pemasukan</p>
                    <p className="font-sans font-semibold text-[16px] sm:text-[17px] lg:text-[18px] text-green-700 mt-1 tabular-nums leading-none">{formatRupiah(totalPemasukan)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-ink-500 font-medium">Total Pengeluaran</p>
                    <p className="font-sans font-semibold text-[16px] sm:text-[17px] lg:text-[18px] text-red-700 mt-1 tabular-nums leading-none">{formatRupiah(totalPengeluaran)}</p>
                  </div>
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    <p className="text-[11px] text-ink-500 font-medium">
                      {isSurplus ? 'Surplus Bulan Ini' : 'Defisit Bulan Ini'}
                    </p>
                    <SurplusBadge masuk={totalPemasukan} keluar={totalPengeluaran} />
                  </div>
                </div>
              </div>

              {rincianErrors.length > 0 && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm space-y-1">
                  {rincianErrors.map((m, i) => <p key={i}>• {m}</p>)}
                </div>
              )}

              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Catatan Pengurus <span className="text-ink-400 font-normal">(opsional)</span></label>
                <textarea value={form.deskripsi} onChange={e => set('deskripsi', e.target.value)} rows={2}
                  placeholder="Penjelasan singkat kondisi keuangan bulan ini, mis. 'Terdapat pengeluaran tambahan untuk renovasi ruang ibadah.'"
                  className="input-admin" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }} className="btn-admin btn-admin-ghost flex-1">Batal</button>
                <button type="submit" disabled={duplicateExists} className="btn-admin btn-admin-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed">
                  {editing ? 'Perbarui Laporan' : 'Simpan Laporan'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="glass overflow-hidden">
          {items.length === 0 ? (
            <div className="p-8 text-center"><Wallet size={40} className="mx-auto mb-3 text-ink-300" /><p className="text-ink-500 font-medium">Belum ada laporan keuangan.</p></div>
          ) : (
            <table className="table-admin">
              <thead>
                <tr>
                  <th>Periode</th>
                  <th>Pemasukan</th>
                  <th>Pengeluaran</th>
                  <th>Surplus / Defisit</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td><p className="font-semibold text-ink-900">{item.periode}</p><p className="text-ink-400 text-xs mt-0.5">{item.judul}</p></td>
                    <td className="font-sans font-semibold text-[16px] sm:text-[17px] lg:text-[18px] text-green-700 tabular-nums leading-none whitespace-nowrap">{formatRupiah(item.total_pemasukan)}</td>
                    <td className="font-sans font-semibold text-[16px] sm:text-[17px] lg:text-[18px] text-red-700 tabular-nums leading-none whitespace-nowrap">{formatRupiah(item.total_pengeluaran)}</td>
                    <td>
                      <SurplusBadge masuk={item.total_pemasukan} keluar={item.total_pengeluaran} />
                    </td>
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
        <MoneyInput value={rincian.jumlah} onChange={v => onUpdate(index, 'jumlah', v)}
          placeholder="0" className="input-admin !w-32 !py-1.5 text-sm text-right tabular-nums" />
      </div>
      <button type="button" onClick={() => onRemove(index)}
        className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center transition shrink-0"
        title="Hapus">
        ✕
      </button>
    </div>
  )
}
