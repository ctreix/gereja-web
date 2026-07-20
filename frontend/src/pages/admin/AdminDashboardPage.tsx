import { useEffect, useState } from 'react'
import AppLayout from '@/components/AppLayout'
import api from '@/lib/api'
import type { AdminDashboard } from '@/types'

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: number; color: string }) {
  return (
    <div className={`glass p-6 flex items-center gap-5 hover:scale-[1.02] transition-transform duration-200`}>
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
          <p className="text-slate-400 text-sm mt-1">Ringkasan data gereja hari ini</p>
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
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <StatCard icon="👥" label="Total Jemaat" value={data.total_jemaat} color="bg-indigo-500/20" />
              <StatCard icon="📅" label="Jadwal Ibadah" value={data.total_jadwal} color="bg-emerald-500/20" />
              <StatCard icon="✅" label="Total Absensi" value={data.total_absensi} color="bg-amber-500/20" />
            </div>

            {/* Statistik Jadwal */}
            <div className="glass p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Kehadiran per Jadwal Ibadah</h2>
              <div className="space-y-3">
                {data.statistik_jadwal.map(j => (
                  <div key={j.id} className="flex items-center justify-between py-3 border-b border-slate-800 last:border-0">
                    <div>
                      <p className="font-medium text-white">{j.nama_ibadah}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${j.jenis_ibadah === 'raya' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                        {j.jenis_ibadah}
                      </span>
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
          </>
        )}
      </div>
    </AppLayout>
  )
}
