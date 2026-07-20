import { useEffect, useState } from 'react'
import AppLayout from '@/components/AppLayout'
import api from '@/lib/api'
import type { JemaatDashboard } from '@/types'

const formatRupiah = (val: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val)

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export default function JemaatDashboardPage() {
  const [data, setData] = useState<JemaatDashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<JemaatDashboard>('/jemaat/dashboard')
      .then(res => setData(res.data))
      .catch(() => setError('Gagal memuat data dashboard.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Header */}
        {data && (
          <div>
            <h1 className="text-2xl font-bold text-white">
              Selamat datang, {data.user.name} 👋
            </h1>
            <p className="text-slate-400 text-sm mt-1">Berikut adalah informasi jemaat Anda</p>
          </div>
        )}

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
            {/* Keuangan Summary */}
            <div className="glass p-6">
              <h2 className="text-lg font-semibold text-white mb-4">💰 Ringkasan Keuangan Gereja</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                  <p className="text-emerald-400 text-xs font-medium uppercase tracking-wide">Total Pemasukan</p>
                  <p className="text-xl font-bold text-white mt-1">{formatRupiah(data.keuangan.total_pemasukan)}</p>
                </div>
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                  <p className="text-red-400 text-xs font-medium uppercase tracking-wide">Total Pengeluaran</p>
                  <p className="text-xl font-bold text-white mt-1">{formatRupiah(data.keuangan.total_pengeluaran)}</p>
                </div>
                <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4">
                  <p className="text-indigo-400 text-xs font-medium uppercase tracking-wide">Saldo Saat Ini</p>
                  <p className={`text-xl font-bold mt-1 ${data.keuangan.saldo >= 0 ? 'text-white' : 'text-red-400'}`}>
                    {formatRupiah(data.keuangan.saldo)}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Jadwal Raya */}
              <div className="glass p-6">
                <h2 className="text-lg font-semibold text-white mb-4">🏛️ Jadwal Ibadah Raya</h2>
                <div className="space-y-3">
                  {data.jadwal.raya.map(j => (
                    <div key={j.id} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-indigo-500/30 transition">
                      <p className="font-semibold text-white">{j.nama_ibadah}</p>
                      <p className="text-slate-400 text-sm mt-1">📅 {j.hari} &bull; ⏰ {j.jam_mulai.slice(0, 5)}</p>
                      <p className="text-slate-400 text-sm">👤 {j.pendeta} &bull; 📍 {j.lokasi}</p>
                    </div>
                  ))}
                  {data.jadwal.raya.length === 0 && (
                    <p className="text-slate-500 text-sm">Tidak ada jadwal ibadah raya.</p>
                  )}
                </div>
              </div>

              {/* Jadwal Harian */}
              <div className="glass p-6">
                <h2 className="text-lg font-semibold text-white mb-4">📖 Jadwal Ibadah Harian</h2>
                <div className="space-y-3">
                  {data.jadwal.harian.map(j => (
                    <div key={j.id} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-emerald-500/30 transition">
                      <p className="font-semibold text-white">{j.nama_ibadah}</p>
                      <p className="text-slate-400 text-sm mt-1">📅 {j.hari} &bull; ⏰ {j.jam_mulai.slice(0, 5)}</p>
                      <p className="text-slate-400 text-sm">👤 {j.pendeta} &bull; 📍 {j.lokasi}</p>
                    </div>
                  ))}
                  {data.jadwal.harian.length === 0 && (
                    <p className="text-slate-500 text-sm">Tidak ada jadwal ibadah harian.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Riwayat Absensi */}
            <div className="glass p-6">
              <h2 className="text-lg font-semibold text-white mb-4">✅ Riwayat Kehadiran Saya</h2>
              {data.riwayat_absensi.length > 0 ? (
                <div className="space-y-2">
                  {data.riwayat_absensi.map(a => (
                    <div key={a.id} className="flex items-center justify-between py-3 border-b border-slate-800 last:border-0">
                      <div>
                        <p className="font-medium text-white">{a.jadwal_ibadah?.nama_ibadah ?? '—'}</p>
                        <p className="text-slate-400 text-sm">{a.jadwal_ibadah?.hari}</p>
                      </div>
                      <span className="text-xs text-slate-500">{formatDate(a.waktu_hadir)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-sm">Belum ada riwayat kehadiran.</p>
              )}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  )
}
