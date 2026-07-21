import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import api from '@/lib/api'
import type { JadwalIbadah } from '@/types'

export default function WelcomePage() {
  const { user } = useAuth()
  const [jadwal, setJadwal] = useState<JadwalIbadah[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<JadwalIbadah[]>('/jadwal')
      .then(res => setJadwal(res.data))
      .catch(err => console.error('Gagal mengambil jadwal:', err))
      .finally(() => setLoading(false))
  }, [])

  const jadwalRaya = jadwal.filter(j => j.jenis_ibadah === 'raya')
  const jadwalHarian = jadwal.filter(j => j.jenis_ibadah === 'harian')

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Navbar */}
      <nav className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">✝️</span>
            <span className="font-extrabold text-white tracking-wider text-lg">GEREJA WEB</span>
          </div>

          <div>
            {user ? (
              <Link
                to={['admin', 'superadmin', 'keuangan', 'audit'].includes(user.role) ? '/admin/dashboard' : '/jemaat/dashboard'}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition shadow-lg shadow-indigo-600/20"
              >
                Dashboard Saya
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition shadow-lg shadow-indigo-600/20"
              >
                Masuk Portal
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative py-24 text-center px-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <span className="px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold uppercase tracking-widest">
            Selamat Datang
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-none">
            Gereja Web Persekutuan Iman
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Bergabunglah bersama kami dalam persekutuan doa, pujian, dan pemberitaan firman Tuhan yang kudus.
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-6 pb-24 w-full space-y-24 relative z-10">
        {/* Ibadah Raya */}
        <section className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Ibadah Raya</h2>
            <div className="h-1 w-12 bg-indigo-500 mx-auto rounded-full mt-3 mb-2" />
            <p className="text-slate-400 text-sm">Ibadah utama bersama seluruh jemaat pada hari Minggu.</p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12 text-slate-500 gap-2">
              <span className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              Memuat jadwal ibadah...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jadwalRaya.map(item => (
                <div key={item.id} className="glass p-6 hover:scale-[1.02] transition-transform duration-200">
                  <span className="inline-block bg-indigo-500/25 border border-indigo-500/40 text-indigo-300 text-xs font-bold px-3 py-1 rounded-full mb-4">
                    {item.hari}
                  </span>
                  <h3 className="text-xl font-bold text-white mb-4">{item.nama_ibadah}</h3>
                  <div className="space-y-2 text-sm text-slate-400">
                    <p className="flex justify-between"><span className="text-slate-500">Waktu:</span> <span>{item.jam_mulai.slice(0, 5)} WIB</span></p>
                    <p className="flex justify-between"><span className="text-slate-500">Pelayan:</span> <span className="text-indigo-400 font-medium">{item.pendeta}</span></p>
                    <p className="flex justify-between"><span className="text-slate-500">Lokasi:</span> <span>{item.lokasi}</span></p>
                  </div>
                </div>
              ))}
              {jadwalRaya.length === 0 && (
                <div className="col-span-full text-center py-12 text-slate-500">
                  Belum ada jadwal ibadah raya yang dipublikasikan.
                </div>
              )}
            </div>
          )}
        </section>

        {/* Ibadah Harian */}
        <section className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Ibadah Harian</h2>
            <div className="h-1 w-12 bg-emerald-500 mx-auto rounded-full mt-3 mb-2" />
            <p className="text-slate-400 text-sm">Doa fajar, persekutuan pemuda, dan ibadah tengah minggu.</p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12 text-slate-500 gap-2">
              <span className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              Memuat jadwal ibadah...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jadwalHarian.map(item => (
                <div key={item.id} className="glass p-6 hover:scale-[1.02] transition-transform duration-200">
                  <span className="inline-block bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-bold px-3 py-1 rounded-full mb-4">
                    {item.hari}
                  </span>
                  <h3 className="text-xl font-bold text-white mb-4">{item.nama_ibadah}</h3>
                  <div className="space-y-2 text-sm text-slate-400">
                    <p className="flex justify-between"><span className="text-slate-500">Waktu:</span> <span>{item.jam_mulai.slice(0, 5)} WIB</span></p>
                    <p className="flex justify-between"><span className="text-slate-500">Pelayan:</span> <span className="text-emerald-400 font-medium">{item.pendeta}</span></p>
                    <p className="flex justify-between"><span className="text-slate-500">Lokasi:</span> <span>{item.lokasi}</span></p>
                  </div>
                </div>
              ))}
              {jadwalHarian.length === 0 && (
                <div className="col-span-full text-center py-12 text-slate-500">
                  Belum ada jadwal ibadah harian yang dipublikasikan.
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-8 text-center text-slate-500 text-sm">
        &copy; {new Date().getFullYear()} Gereja Web. All Rights Reserved.
      </footer>
    </div>
  )
}
