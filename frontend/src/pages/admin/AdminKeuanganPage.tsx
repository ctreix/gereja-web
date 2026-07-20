import { useEffect, useState, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import api from '@/lib/api'
import type { Keuangan, PaginatedResponse } from '@/types'

const formatRupiah = (val: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val)

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })

export default function AdminKeuanganPage() {
  const [data, setData] = useState<PaginatedResponse<Keuangan> | null>(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState({
    jenis: 'pemasukan',
    nominal: '',
    keterangan: '',
    tanggal_transaksi: new Date().toISOString().slice(0, 10),
  })

  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState<number | null>(null)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

  const fetchKeuangan = (p: number) => {
    setLoading(true)
    api.get<PaginatedResponse<Keuangan>>(`/admin/keuangan?page=${p}`)
      .then(res => setData(res.data))
      .catch(() => setErrorMsg('Gagal memuat data keuangan.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchKeuangan(page)
  }, [page])

  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setValidationErrors({})
    setErrorMsg('')
    setSuccessMsg('')
    setSubmitting(true)
    try {
      await api.post('/admin/keuangan', form)
      setSuccessMsg('Transaksi keuangan berhasil dicatat.')
      setFormOpen(false)
      setForm({
        jenis: 'pemasukan',
        nominal: '',
        keterangan: '',
        tanggal_transaksi: new Date().toISOString().slice(0, 10),
      })
      fetchKeuangan(page)
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err: any) {
      if (err.response?.data?.errors) {
        const flat: Record<string, string> = {}
        Object.entries(err.response.data.errors).forEach(([k, v]) => { flat[k] = (v as string[])[0] })
        setValidationErrors(flat)
      } else {
        setErrorMsg(err.response?.data?.message ?? 'Gagal menyimpan transaksi.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus transaksi ini?')) return
    setDeleting(id)
    try {
      await api.delete(`/admin/keuangan/${id}`)
      setSuccessMsg('Transaksi berhasil dihapus.')
      fetchKeuangan(page)
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch {
      setErrorMsg('Gagal menghapus transaksi.')
    } finally {
      setDeleting(null)
    }
  }

  const fe = (field: string) => validationErrors[field]
    ? <p className="text-red-400 text-xs mt-1">{validationErrors[field]}</p>
    : null

  const inputClass = "w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Laporan Keuangan</h1>
            <p className="text-slate-400 text-sm mt-1">Kelola pencatatan kas masuk & keluar</p>
          </div>
          <button
            onClick={() => setFormOpen(!formOpen)}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/30"
          >
            {formOpen ? 'Batal' : '+ Catat Transaksi'}
          </button>
        </div>

        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">{successMsg}</div>
        )}
        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{errorMsg}</div>
        )}

        {formOpen && (
          <div className="glass p-6 max-w-xl">
            <h2 className="text-lg font-semibold text-white mb-4">Catat Transaksi Baru</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Jenis Kas</label>
                  <select value={form.jenis} onChange={e => set('jenis', e.target.value)} className={inputClass}>
                    <option value="pemasukan">Kas Masuk (Pemasukan)</option>
                    <option value="pengeluaran">Kas Keluar (Pengeluaran)</option>
                  </select>
                  {fe('jenis')}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Tanggal Transaksi</label>
                  <input type="date" value={form.tanggal_transaksi} onChange={e => set('tanggal_transaksi', e.target.value)} required className={inputClass} />
                  {fe('tanggal_transaksi')}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Nominal (Rupiah)</label>
                <input type="number" step="0.01" value={form.nominal} onChange={e => set('nominal', e.target.value)} required placeholder="Contoh: 100000" className={inputClass} />
                {fe('nominal')}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Keterangan / Deskripsi</label>
                <input type="text" value={form.keterangan} onChange={e => set('keterangan', e.target.value)} required placeholder="Persembahan Kasih, Pembayaran Listrik, dll." className={inputClass} />
                {fe('keterangan')}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold rounded-xl transition"
              >
                {submitting ? 'Menyimpan...' : 'Simpan Transaksi'}
              </button>
            </form>
          </div>
        )}

        <div className="glass overflow-hidden">
          {loading ? (
            <div className="p-8 flex items-center gap-3 text-slate-400">
              <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              Memuat data keuangan...
            </div>
          ) : !data || data.data.length === 0 ? (
            <div className="p-8 text-center text-slate-500">Belum ada pencatatan kas masuk / keluar.</div>
          ) : (
            <>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700/50">
                    <th className="text-left px-6 py-4 text-slate-400 font-medium">Tanggal</th>
                    <th className="text-left px-6 py-4 text-slate-400 font-medium">Keterangan</th>
                    <th className="text-left px-6 py-4 text-slate-400 font-medium">Jenis</th>
                    <th className="text-left px-6 py-4 text-slate-400 font-medium">Nominal</th>
                    <th className="text-left px-6 py-4 text-slate-400 font-medium">Dicatat Oleh</th>
                    <th className="text-right px-6 py-4 text-slate-400 font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {data.data.map(k => (
                    <tr key={k.id} className="hover:bg-slate-800/30 transition">
                      <td className="px-6 py-4 text-slate-300">{formatDate(k.tanggal_transaksi)}</td>
                      <td className="px-6 py-4 font-medium text-white">{k.keterangan}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${k.jenis === 'pemasukan' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                          {k.jenis}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-white">
                        {k.jenis === 'pemasukan' ? '+' : '-'} {formatRupiah(k.nominal)}
                      </td>
                      <td className="px-6 py-4 text-slate-400">{k.user?.name ?? '—'}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDelete(k.id)}
                          disabled={deleting === k.id}
                          className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 text-xs font-medium transition disabled:opacity-50"
                        >
                          {deleting === k.id ? '...' : 'Hapus'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {data.last_page > 1 && (
                <div className="p-4 border-t border-slate-800 flex items-center justify-between">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs text-white"
                  >
                    Sebelumnya
                  </button>
                  <span className="text-xs text-slate-400">Halaman {page} dari {data.last_page}</span>
                  <button
                    onClick={() => setPage(p => Math.min(data.last_page, p + 1))}
                    disabled={page === data.last_page}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs text-white"
                  >
                    Berikutnya
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
