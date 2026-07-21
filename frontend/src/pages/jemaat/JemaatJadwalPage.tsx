import { useEffect, useState } from 'react'
import PublicLayout from '@/components/PublicLayout'
import api from '@/lib/api'
import type { JadwalIbadah } from '@/types'

// ─── Constants ────────────────────────────────────────────────────────────────

const JENIS_LABEL: Record<string, { label: string; icon: string; color: string }> = {
  raya:    { label: 'Ibadah Raya',          icon: '🏛️',  color: 'border-indigo-500/30 bg-indigo-500/5'  },
  harian:  { label: 'Ibadah Harian',        icon: '📖', color: 'border-teal-500/30 bg-teal-500/5'     },
  pemuda:  { label: 'Ibadah Pemuda',        icon: '🔥', color: 'border-orange-500/30 bg-orange-500/5' },
  wanita:  { label: 'Persekutuan Wanita',   icon: '🌸', color: 'border-pink-500/30 bg-pink-500/5'     },
  lansia:  { label: 'Ibadah Lansia',        icon: '🕊️',  color: 'border-amber-500/30 bg-amber-500/5'  },
  anak:    { label: 'Sekolah Minggu',       icon: '⭐', color: 'border-emerald-500/30 bg-emerald-500/5'},
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function JemaatJadwalPage() {
  const [jadwal, setJadwal] = useState<JadwalIbadah[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get<JadwalIbadah[]>('/jadwal')
      .then(res => setJadwal(res.data))
      .catch(() => setError('Gagal memuat jadwal ibadah. Silakan muat ulang halaman.'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = jadwal.filter(j =>
    j.nama_ibadah.toLowerCase().includes(search.toLowerCase()) ||
    j.hari.toLowerCase().includes(search.toLowerCase()) ||
    j.pendeta.toLowerCase().includes(search.toLowerCase()) ||
    j.lokasi.toLowerCase().includes(search.toLowerCase())
  )

  // Group by jenis_ibadah, preserving order: raya → harian → others
  const ORDER = ['raya', 'harian', 'pemuda', 'wanita', 'lansia', 'anak']
  const grouped = filtered.reduce<Record<string, JadwalIbadah[]>>((acc, j) => {
    if (!acc[j.jenis_ibadah]) acc[j.jenis_ibadah] = []
    acc[j.jenis_ibadah].push(j)
    return acc
  }, {})
  const sortedGroups = Object.entries(grouped).sort(
    ([a], [b]) => (ORDER.indexOf(a) === -1 ? 99 : ORDER.indexOf(a)) - (ORDER.indexOf(b) === -1 ? 99 : ORDER.indexOf(b))
  )

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
      <div className="space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white">Jadwal Ibadah</h1>
          <p className="text-slate-400 mt-1 text-lg">
            Temukan jadwal ibadah dan persekutuan yang Anda cari
          </p>
        </div>

        {/* Search — besar agar mudah digunakan lansia */}
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Cari nama ibadah, hari, pendeta, atau lokasi..."
          className="w-full px-5 py-4 rounded-2xl bg-slate-800 border border-slate-700 text-white text-lg placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition"
        />

        {/* ── Loading State ───── */}
        {loading && (
          <div className="glass p-14 flex flex-col items-center gap-5">
            <div className="w-14 h-14 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400 text-xl font-medium">Memuat jadwal ibadah...</p>
          </div>
        )}

        {/* ── Error State ─────── */}
        {error && !loading && (
          <div className="glass p-6 border border-red-500/30 bg-red-500/5">
            <div className="flex items-start gap-4">
              <span className="text-4xl flex-shrink-0">⚠️</span>
              <div>
                <p className="text-red-400 font-bold text-xl">Gagal Memuat Jadwal</p>
                <p className="text-red-400/70 mt-1 text-base">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 px-6 py-3 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-400 rounded-xl text-base font-semibold transition"
                >
                  Coba Lagi
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Empty State ──────── */}
        {!loading && !error && filtered.length === 0 && (
          <div className="glass p-14 text-center">
            <p className="text-6xl mb-5">📅</p>
            <p className="text-white font-bold text-2xl">
              {search ? 'Jadwal tidak ditemukan' : 'Belum ada jadwal ibadah'}
            </p>
            <p className="text-slate-400 mt-3 text-lg">
              {search
                ? `Tidak ada jadwal yang cocok dengan "${search}". Coba kata kunci lain.`
                : 'Jadwal ibadah akan tampil di sini setelah diinput oleh pengurus gereja.'}
            </p>
            {search && (
              <button
                onClick={() => setSearch('')}
                className="mt-5 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-base font-semibold transition"
              >
                Hapus Pencarian
              </button>
            )}
          </div>
        )}

        {/* ── Results ─────────── */}
        {!loading && !error && sortedGroups.map(([jenis, items]) => {
          const meta = JENIS_LABEL[jenis] ?? { label: jenis, icon: '⛪', color: 'border-slate-500/30 bg-slate-500/5' }
          return (
            <div key={jenis}>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{meta.icon}</span>
                <h2 className="text-2xl font-bold text-white">{meta.label}</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-700 text-slate-400 text-sm font-medium">
                  {items.length}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {items.map(j => (
                  <div
                    key={j.id}
                    className={`glass p-6 border ${meta.color} hover:scale-[1.01] transition-transform duration-200`}
                  >
                    <h3 className="text-xl font-bold text-white mb-4">{j.nama_ibadah}</h3>
                    <div className="space-y-2.5 text-base">
                      <p className="text-slate-300">
                        <span className="text-slate-500">📅 Hari</span>
                        <span className="font-semibold text-white ml-2">{j.hari}</span>
                      </p>
                      <p className="text-slate-300">
                        <span className="text-slate-500">⏰ Pukul</span>
                        <span className="font-semibold text-white ml-2">{j.jam_mulai.slice(0, 5)} WIB</span>
                      </p>
                      <p className="text-slate-300">
                        <span className="text-slate-500">👤 Pendeta</span>
                        <span className="text-white ml-2">{j.pendeta}</span>
                      </p>
                      <p className="text-slate-300">
                        <span className="text-slate-500">📍 Lokasi</span>
                        <span className="text-white ml-2">{j.lokasi}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
          </div>
    </PublicLayout>
  )
}

