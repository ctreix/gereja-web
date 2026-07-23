import { useEffect, useState } from 'react'
import AppLayout from '@/components/AppLayout'
import api from '@/lib/api'
import type { AdminDashboard } from '@/types'

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: number; color: string }) {
  return (
    <div className="glass p-6 flex items-center gap-5 hover:scale-[1.02] transition-transform duration-200">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-slate-400 text-sm">{label}</p>
        <p className="text-3xl font-bold text-white mt-0.5">{value.toLocaleString()}</p>
      </div>
    </div>
  )
}

function KeuanganCard({ icon, label, value, color }: { icon: string; label: string; value: string; color: string }) {
  return (
    <div className="glass p-5 flex items-center gap-4 hover:scale-[1.02] transition-transform duration-200">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl ${color}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-slate-400 text-xs">{label}</p>
        <p className="text-lg font-bold text-white mt-0.5 truncate">{value}</p>
      </div>
    </div>
  )
}

function AttendanceChart({ trend }: { trend?: { tanggal: string; jumlah: number }[] }) {
  if (!trend || trend.length === 0) {
    return (
      <div className="text-slate-500 text-sm text-center py-12">
        Belum ada data perkembangan grafik absensi.
      </div>
    )
  }

  const maxVal = Math.max(...trend.map(t => t.jumlah), 5)
  const chartHeight = 150
  const barWidth = 40

  const formatDateLabel = (dateStr: string) => {
    try {
      const d = new Date(dateStr)
      return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })
    } catch {
      return dateStr
    }
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[500px] h-[220px] flex flex-col justify-between pt-4">
        <div className="relative flex-1 flex flex-col justify-between border-b border-slate-700/50">
          <div className="absolute top-0 w-full border-t border-slate-800/30 flex justify-between text-[10px] text-slate-500 pt-1">
            <span>{maxVal} jemaat</span>
          </div>
          <div className="absolute top-1/2 w-full border-t border-slate-800/30 flex justify-between text-[10px] text-slate-500 pt-1">
            <span>{Math.round(maxVal / 2)}</span>
          </div>
          <div className="absolute bottom-0 w-full flex justify-between text-[10px] text-slate-500 pb-1">
            <span>0</span>
          </div>

          <div className="absolute inset-0 flex items-end justify-around px-8">
            {trend.map((t, idx) => {
              const barHeight = (t.jumlah / maxVal) * chartHeight
              return (
                <div key={idx} className="flex flex-col items-center group relative" style={{ width: barWidth }}>
                  <div className="absolute bottom-full mb-2 bg-slate-900 border border-slate-700 text-white text-xs py-1.5 px-2.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 shadow-lg shadow-black/40">
                    {t.jumlah} Jemaat hadir
                  </div>
                  <div
                    className="w-8 bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-t-lg group-hover:from-indigo-500 group-hover:to-indigo-300 transition-all duration-300 shadow-md shadow-indigo-600/10"
                    style={{ height: `${barHeight}px` }}
                  />
                  <span className="text-xs text-slate-400 mt-2 block select-none">
                    {formatDateLabel(t.tanggal)}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function formatRupiah(val: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val)
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<AdminDashboard>('/admin/dashboard')
      .then(res => setData(res.data))
      .catch(() => setError('Gagal memuat data dashboard.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard Admin</h1>
          <p className="text-slate-400 text-sm mt-1">Ringkasan data gereja secara realtime dari database</p>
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
            {/* ── Stat Cards: Baris 1 (4 card) ─────────────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard icon="👥" label="Jumlah Jemaat" value={data.total_jemaat} color="bg-indigo-500/20" />
              <StatCard icon="📰" label="Jumlah Berita" value={data.total_berita} color="bg-sky-500/20" />
              <StatCard icon="📝" label="Jumlah Artikel" value={data.total_artikel} color="bg-violet-500/20" />
              <StatCard icon="📅" label="Jumlah Jadwal" value={data.total_jadwal} color="bg-emerald-500/20" />
            </div>

            {/* ── Stat Cards: Baris 2 (3 card) ─────────────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <StatCard icon="🏛️" label="Jumlah Komisi" value={data.total_komisi} color="bg-amber-500/20" />
              <StatCard icon="🖼️" label="Jumlah Dokumentasi" value={data.total_album} color="bg-pink-500/20" />
              <StatCard icon="💰" label="Ringkasan Keuangan" value={data.ringkasan_keuangan.saldo} color="bg-teal-500/20" />
            </div>

            {/* ── Ringkasan Keuangan Detail ────────────────────────────────── */}
            <div className="glass p-6">
              <h2 className="text-lg font-semibold text-white mb-4">💳 Ringkasan Keuangan</h2>
              <p className="text-xs text-slate-400 mb-4">Rekap total pemasukan, pengeluaran, dan saldo dari seluruh laporan keuangan</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <KeuanganCard
                  icon="📈"
                  label="Total Pemasukan"
                  value={formatRupiah(data.ringkasan_keuangan.total_pemasukan)}
                  color="bg-emerald-500/20"
                />
                <KeuanganCard
                  icon="📉"
                  label="Total Pengeluaran"
                  value={formatRupiah(data.ringkasan_keuangan.total_pengeluaran)}
                  color="bg-red-500/20"
                />
                <KeuanganCard
                  icon="💳"
                  label="Saldo Bersih"
                  value={formatRupiah(data.ringkasan_keuangan.saldo)}
                  color={data.ringkasan_keuangan.saldo >= 0 ? 'bg-indigo-500/20' : 'bg-red-500/20'}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Grafik Perkembangan Kehadiran */}
              <div className="glass p-6">
                <h2 className="text-lg font-semibold text-white mb-2">📈 Tren Kehadiran Absensi</h2>
                <p className="text-xs text-slate-400 mb-4">Grafik perkembangan kehadiran jemaat harian</p>
                <AttendanceChart trend={data.tren_kehadiran} />
              </div>

              {/* Statistik Jadwal */}
              <div className="glass p-6">
                <h2 className="text-lg font-semibold text-white mb-2">📋 Kehadiran per Jadwal Ibadah</h2>
                <p className="text-xs text-slate-400 mb-4">Jumlah absensi jemaat terdaftar berdasarkan jadwal</p>
                <div className="space-y-3">
                  {data.statistik_jadwal.map(j => (
                    <div key={j.id} className="flex items-center justify-between py-3 border-b border-slate-800 last:border-0">
                      <div>
                        <p className="font-medium text-white">{j.nama_ibadah}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-white">{j.jumlah_hadir}</p>
                        <p className="text-xs text-slate-500">kehadiran</p>
                      </div>
                    </div>
                  ))}
                  {data.statistik_jadwal.length === 0 && (
                    <p className="text-slate-500 text-sm text-center py-4">Belum ada data jadwal ibadah.</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  )
}
