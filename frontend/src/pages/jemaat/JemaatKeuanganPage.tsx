import { useState } from 'react'
import PublicLayout from '@/components/PublicLayout'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import type { LaporanKeuangan } from '@/pages/admin/AdminLaporanKeuanganPage'

// ─── Constants ────────────────────────────────────────────────────────────────

const formatRupiah = (val: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val)

// ─── Component ────────────────────────────────────────────────────────────────

export default function JemaatKeuanganPage() {
  const [allLaporan] = useLocalStorage<LaporanKeuangan[]>('dscm_laporan_keuangan', [])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  // Hanya tampilkan laporan yang sudah dipublikasikan
  const laporan = allLaporan.filter(l => l.status === 'publish')

  const selectedLaporan = laporan.find(l => l.id === selectedId) ?? null

  // Agregat total semua laporan publik
  const totalPemasukan = laporan.reduce((s, l) => s + l.total_pemasukan, 0)
  const totalPengeluaran = laporan.reduce((s, l) => s + l.total_pengeluaran, 0)
  const saldoTotal = totalPemasukan - totalPengeluaran

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
      <div className="space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-white">Laporan Keuangan Gereja</h1>
          <p className="text-slate-400 text-sm mt-1">
            Transparansi laporan keuangan gereja yang telah diterbitkan oleh pengurus
          </p>
        </div>

        {/* Summary Cards */}
        {laporan.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="glass p-6">
              <p className="text-slate-400 text-sm font-medium">Total Pemasukan</p>
              <p className="text-3xl font-bold text-emerald-400 mt-2">{formatRupiah(totalPemasukan)}</p>
              <p className="text-slate-600 text-xs mt-1">dari {laporan.length} laporan</p>
            </div>
            <div className="glass p-6">
              <p className="text-slate-400 text-sm font-medium">Total Pengeluaran</p>
              <p className="text-3xl font-bold text-red-400 mt-2">{formatRupiah(totalPengeluaran)}</p>
              <p className="text-slate-600 text-xs mt-1">dari {laporan.length} laporan</p>
            </div>
            <div className="glass p-6">
              <p className="text-slate-400 text-sm font-medium">Saldo Kumulatif</p>
              <p className={`text-3xl font-bold mt-2 ${saldoTotal >= 0 ? 'text-indigo-400' : 'text-red-400'}`}>
                {formatRupiah(saldoTotal)}
              </p>
              <p className="text-slate-600 text-xs mt-1">gabungan semua periode</p>
            </div>
          </div>
        )}

        {/* Laporan Table */}
        <div className="glass overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800">
            <h2 className="text-lg font-semibold text-white">Daftar Laporan Keuangan</h2>
          </div>

          {laporan.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-4xl mb-3">📄</p>
              <p className="text-slate-400 font-medium">Belum ada laporan keuangan yang dipublikasikan.</p>
              <p className="text-slate-600 text-sm mt-1">
                Laporan akan tampil di sini setelah pengurus gereja menerbitkannya.
              </p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Judul / Periode</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Pemasukan</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Pengeluaran</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Saldo</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">PDF</th>
                  <th className="text-right px-6 py-4 text-slate-400 font-medium">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {laporan.map(item => (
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
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 hover:text-indigo-300 text-xs font-medium transition"
                        >
                          📄 Unduh PDF
                        </a>
                      ) : (
                        <span className="text-slate-600 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedId(selectedId === item.id ? null : item.id)}
                        className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white text-xs font-medium transition"
                      >
                        {selectedId === item.id ? 'Tutup' : 'Lihat'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Detail Panel */}
        {selectedLaporan && (
          <div className="glass p-6 border border-indigo-500/20">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-xl font-bold text-white">{selectedLaporan.judul}</h2>
                <p className="text-indigo-400 text-sm mt-0.5">{selectedLaporan.periode}</p>
              </div>
              <button
                onClick={() => setSelectedId(null)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition text-sm"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <p className="text-xs text-slate-500 uppercase tracking-wider">Pemasukan</p>
                <p className="text-xl font-bold text-emerald-400 mt-1">
                  {formatRupiah(selectedLaporan.total_pemasukan)}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                <p className="text-xs text-slate-500 uppercase tracking-wider">Pengeluaran</p>
                <p className="text-xl font-bold text-red-400 mt-1">
                  {formatRupiah(selectedLaporan.total_pengeluaran)}
                </p>
              </div>
              <div className={`p-4 rounded-xl border ${selectedLaporan.saldo >= 0 ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Saldo</p>
                <p className={`text-xl font-bold mt-1 ${selectedLaporan.saldo >= 0 ? 'text-indigo-400' : 'text-red-400'}`}>
                  {formatRupiah(selectedLaporan.saldo)}
                </p>
              </div>
            </div>

            {selectedLaporan.deskripsi && (
              <div className="mb-4">
                <p className="text-sm font-medium text-slate-400 mb-2">Keterangan</p>
                <p className="text-slate-300 text-sm leading-relaxed bg-slate-800/50 rounded-xl p-4">
                  {selectedLaporan.deskripsi}
                </p>
              </div>
            )}

            {selectedLaporan.pdf_link && (
              <a
                href={selectedLaporan.pdf_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition"
              >
                📄 Unduh Laporan PDF Lengkap
              </a>
            )}
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-slate-700 text-xs text-center pb-2">
          Laporan keuangan diterbitkan oleh pengurus gereja DSCM Batu sebagai bentuk transparansi kepada jemaat.
          Untuk pertanyaan, hubungi sekretariat gereja.
        </p>
      </div>
          </div>
    </PublicLayout>
  )
}

