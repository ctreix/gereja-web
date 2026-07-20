import { useEffect, useState } from 'react'
import AppLayout from '@/components/AppLayout'
import api from '@/lib/api'
import type { KeuanganRingkasan } from '@/types'

const formatRupiah = (val: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val)

export default function JemaatKeuanganPage() {
  const [data, setData] = useState<KeuanganRingkasan | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<KeuanganRingkasan>('/jemaat/keuangan')
      .then(res => setData(res.data))
      .catch(() => setError('Gagal memuat ringkasan keuangan.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Ringkasan Keuangan</h1>
          <p className="text-slate-400 text-sm mt-1">Transparansi kas kas jemaat gereja</p>
        </div>

        {loading && (
          <div className="flex items-center gap-3 text-slate-400">
            <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            Memuat data...
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400">{error}</div>
        )}

        {data && (
          <>
            {/* Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="glass p-6">
                <p className="text-slate-400 text-sm font-medium">Total Pemasukan</p>
                <p className="text-3xl font-bold text-emerald-400 mt-2">{formatRupiah(data.total_pemasukan)}</p>
              </div>
              <div className="glass p-6">
                <p className="text-slate-400 text-sm font-medium">Total Pengeluaran</p>
                <p className="text-3xl font-bold text-red-400 mt-2">{formatRupiah(data.total_pengeluaran)}</p>
              </div>
              <div className="glass p-6">
                <p className="text-slate-400 text-sm font-medium">Saldo Kas Saat Ini</p>
                <p className={`text-3xl font-bold mt-2 ${data.saldo >= 0 ? 'text-indigo-400' : 'text-red-400'}`}>
                  {formatRupiah(data.saldo)}
                </p>
              </div>
            </div>

            {/* Monthly Trend Table (as fallback for Chart.js) */}
            <div className="glass p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Tren Keuangan 6 Bulan Terakhir</h2>
              <div className="overflow-hidden rounded-xl border border-slate-700/50">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-800/40 border-b border-slate-700/50">
                      <th className="text-left px-6 py-4 text-slate-400 font-medium">Bulan</th>
                      <th className="text-left px-6 py-4 text-slate-400 font-medium">Pemasukan</th>
                      <th className="text-left px-6 py-4 text-slate-400 font-medium">Pengeluaran</th>
                      <th className="text-left px-6 py-4 text-slate-400 font-medium">Surplus/Defisit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {data.grafik.labels.map((label, index) => {
                      const pem = data.grafik.pemasukan[index]
                      const peng = data.grafik.pengeluaran[index]
                      const diff = pem - peng
                      return (
                        <tr key={label} className="hover:bg-slate-800/30 transition">
                          <td className="px-6 py-4 font-medium text-white">{label}</td>
                          <td className="px-6 py-4 text-emerald-400 font-semibold">{formatRupiah(pem)}</td>
                          <td className="px-6 py-4 text-red-400 font-semibold">{formatRupiah(peng)}</td>
                          <td className={`px-6 py-4 font-bold ${diff >= 0 ? 'text-indigo-400' : 'text-red-400'}`}>
                            {diff >= 0 ? '+' : ''}{formatRupiah(diff)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  )
}
