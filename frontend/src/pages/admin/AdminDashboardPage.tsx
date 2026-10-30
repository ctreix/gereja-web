import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Newspaper, CalendarDays, Building2, Images,
  TrendingUp, TrendingDown, Wallet, ChevronRight,
  Sparkles, UserCheck, LayoutList, ArrowUpRight,
  BarChart3, Info, Plus, Users,
  Eye, Globe, CalendarRange, UserRound,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, AreaChart, Area,
} from 'recharts'
import AppLayout from '@/components/AppLayout'
import SurplusBadge from '@/components/SurplusBadge'
import RekapPengunjung from '@/components/RekapPengunjung'
import { useAuth } from '@/contexts/AuthContext'
import api from '@/lib/api'
import { formatRupiah, surplusData, sortJadwalByHariJam } from '@/lib/utils'
import type { AdminDashboard, StatistikPengunjung } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const NAMA_BULAN = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
]

const today = new Date().toLocaleDateString('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  value,
  color,
  delay = 0,
  to,
}: {
  icon: React.ReactNode
  label: string
  value: number
  color: string
  delay?: number
  /** Jika diisi, seluruh kartu menjadi link (mis. stat Member → /admin/member) */
  to?: string
}) {
  const content = (
    <>
      <div className={`icon-gold icon-gold-lg ${color} shrink-0`}>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-sans text-ink-400 text-xs font-medium uppercase tracking-[0.06em] truncate">{label}</p>
        <p className="font-sans font-bold text-ink-950 text-2xl mt-0.5 tabular-nums truncate">{value.toLocaleString()}</p>
      </div>
    </>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease, delay }}
      className={`stat-card ${to ? 'stat-card-link' : ''}`}
    >
      {to ? (
        <Link to={to} className="flex items-center gap-5 w-full h-full min-w-0 group" title={`Kelola ${label}`}>
          {content}
          <ChevronRight size={16} className="text-ink-300 group-hover:text-gold-600 group-hover:translate-x-0.5 transition-all duration-300 ml-auto shrink-0" />
        </Link>
      ) : (
        content
      )}
    </motion.div>
  )
}

// ─── Quick Action Card ────────────────────────────────────────────────────────

function QuickAction({
  icon,
  label,
  to,
  color,
  delay = 0,
}: {
  icon: React.ReactNode
  label: string
  to: string
  color: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease, delay }}
    >
      <Link
        to={to}
        className="flex items-center gap-3.5 px-4 py-3.5 rounded-xl bg-white border border-ivory-200 hover:border-gold-400/50 hover:shadow-[0_4px_16px_rgba(202,145,24,0.1)] transition-all duration-300 group"
      >
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color} transition-transform duration-300 group-hover:scale-110`}>
          {icon}
        </div>
        <span className="font-sans text-sm font-medium text-ink-700 group-hover:text-ink-950 transition-colors flex-1">
          {label}
        </span>
        <ChevronRight size={15} className="text-ink-300 group-hover:text-gold-600 transition-colors" />
      </Link>
    </motion.div>
  )
}

// ─── Keuangan Card ────────────────────────────────────────────────────────────

function KeuanganCard({
  icon,
  label,
  value,
  color,
  delay = 0,
  children,
}: {
  icon: React.ReactNode
  label: string
  value?: number
  color: string
  delay?: number
  children?: React.ReactNode
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease, delay }}
      className="bg-white border border-ivory-200 rounded-2xl p-5 flex items-center gap-4 hover:shadow-[0_4px_20px_rgba(18,18,17,0.06)] transition-shadow duration-300"
    >
      <div className={`icon-gold ${color}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="font-sans text-ink-400 text-xs font-medium">{label}</p>
        {children ?? (
          <p className="font-sans font-semibold text-ink-950 text-[16px] sm:text-[17px] lg:text-[18px] mt-0.5 truncate tabular-nums leading-none">{formatRupiah(value)}</p>
        )}
      </div>
    </motion.div>
  )
}

// ─── Recent Item Row ──────────────────────────────────────────────────────────

function RecentBeritaRow({ item }: { item: { id: number; judul: string; kategori: string; tanggal: string; status: string } }) {
  return (
    <Link
      to={`/admin/berita`}
      className="flex items-center justify-between p-3 rounded-xl hover:bg-ivory-50 transition-colors group"
    >
      <div className="min-w-0 flex-1">
        <p className="font-sans text-sm font-medium text-ink-900 truncate group-hover:text-gold-700 transition-colors">
          {item.judul}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="font-sans text-[10px] uppercase tracking-[0.1em] text-ink-400">{item.kategori}</span>
          <span className="w-1 h-1 rounded-full bg-ivory-300" />
          <span className="font-sans text-xs text-ink-400">{item.tanggal}</span>
          <span className={`badge-admin text-[9px] ${item.status === 'publish' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
            {item.status === 'publish' ? 'Published' : 'Draft'}
          </span>
        </div>
      </div>
      <ArrowUpRight size={14} className="text-ink-300 group-hover:text-gold-600 transition-colors shrink-0" />
    </Link>
  )
}

function RecentJadwalRow({ item }: { item: { id: number; nama_ibadah: string; hari: string; jam_mulai: string; status: string } }) {
  return (
    <Link
      to={`/admin/jadwal`}
      className="flex items-center justify-between p-3 rounded-xl hover:bg-ivory-50 transition-colors group"
    >
      <div className="min-w-0 flex-1">
        <p className="font-sans text-sm font-medium text-ink-900 truncate group-hover:text-gold-700 transition-colors">
          {item.nama_ibadah}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="font-sans text-xs text-ink-400">{item.hari}</span>
          <span className="w-1 h-1 rounded-full bg-ivory-300" />
          <span className="font-sans text-xs text-ink-400">{item.jam_mulai}</span>
          <span className={`badge-admin text-[9px] ${item.status === 'publish' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
            {item.status === 'publish' ? 'Published' : 'Draft'}
          </span>
        </div>
      </div>
      <ArrowUpRight size={14} className="text-ink-300 group-hover:text-gold-600 transition-colors shrink-0" />
    </Link>
  )
}

// ─── Chart Tooltip ────────────────────────────────────────────────────────────

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-ivory-200 rounded-xl shadow-xl p-4 font-sans text-sm">
      <p className="font-semibold text-ink-900 mb-2">{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2 text-ink-600">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
          {p.name}: <span className="font-medium text-ink-900">{formatRupiah(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Statistik Pengunjung Website ─────────────────────────────────────────────

function PengunjungTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-ivory-200 rounded-xl shadow-xl p-3 font-sans text-sm">
      <p className="font-semibold text-ink-900 mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2 text-ink-600">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
          {p.name}: <span className="font-medium text-ink-900 tabular-nums">{Number(p.value).toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

/**
 * Pengunjung website publik — dimuat terpisah dari /admin/dashboard agar
 * gagal/lambatnya statistik tidak menahan ringkasan data lain.
 */
function StatistikPengunjungSection() {
  const [stat, setStat] = useState<StatistikPengunjung | null>(null)
  const [gagal, setGagal] = useState(false)

  useEffect(() => {
    api.get<StatistikPengunjung>('/admin/statistik-pengunjung')
      .then(res => setStat(res.data))
      .catch(() => setGagal(true))
  }, [])

  if (gagal) {
    return (
      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-sans text-sm">
        Statistik pengunjung belum bisa dimuat.
      </div>
    )
  }
  if (!stat) return null

  const grafik = stat.grafik_30_hari.map(d => {
    const [, bulan, tgl] = d.tanggal.split('-').map(Number)
    return { name: `${tgl} ${NAMA_BULAN[bulan - 1]}`, Pengunjung: d.pengunjung, 'Halaman dilihat': d.tayangan }
  })
  const maxTayangan = Math.max(1, ...stat.halaman_populer.map(h => h.tayangan))

  return (
    <div>
      <h2 className="font-display font-bold text-ink-950 text-lg mb-1">Pengunjung Website</h2>
      <p className="font-sans text-ink-400 text-xs mb-4">
        Dihitung otomatis dari web publik. Satu orang dihitung sekali per hari; bot &amp; mesin pencari tidak dihitung.
      </p>
      {/* Kartu ringkas (bukan StatCard) agar label tidak terpotong di HP */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {([
          [UserRound, 'Hari Ini', 'pengunjung', stat.hari_ini],
          [CalendarRange, 'Bulan Ini', 'pengunjung', stat.bulan_ini],
          [Globe, 'Total', 'pengunjung', stat.total],
          [Eye, 'Bulan Ini', 'halaman dilihat', stat.tayangan_bulan_ini],
        ] as const).map(([Ikon, label, satuan, nilai], i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease, delay: i * 0.06 }}
            className="bg-white border border-ivory-200 rounded-2xl p-4 sm:p-5 min-w-0"
          >
            <div className="flex items-center gap-2 text-gold-600">
              <Ikon size={18} />
              <span className="font-sans text-ink-400 text-xs font-medium uppercase tracking-[0.06em]">{label}</span>
            </div>
            <p className="font-sans font-bold text-ink-950 text-2xl mt-2 tabular-nums">{nilai.toLocaleString()}</p>
            <p className="font-sans text-ink-400 text-xs">{satuan}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.2 }}
          className="bg-white border border-ivory-200 rounded-2xl p-6 lg:col-span-2 min-w-0"
        >
          <div className="flex items-center gap-3 mb-1">
            <BarChart3 size={20} className="text-gold-600" />
            <h3 className="font-display font-bold text-ink-950 text-base">Pengunjung 30 Hari Terakhir</h3>
          </div>
          <p className="font-sans text-ink-400 text-xs mb-5">Jumlah pengunjung dan halaman yang dilihat per hari</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={grafik}>
                <defs>
                  <linearGradient id="isiPengunjung" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c89116" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#c89116" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0ede5" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#8c887d' }} axisLine={{ stroke: '#e3dfd5' }} tickLine={false} interval="preserveStartEnd" minTickGap={24} />
                <YAxis tick={{ fontSize: 11, fill: '#8c887d' }} axisLine={false} tickLine={false} allowDecimals={false} width={32} />
                <Tooltip content={<PengunjungTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} iconType="circle" iconSize={8} />
                <Area type="monotone" dataKey="Halaman dilihat" stroke="#a8a294" strokeWidth={1.5} strokeDasharray="4 3" fill="none" />
                <Area type="monotone" dataKey="Pengunjung" stroke="#c89116" strokeWidth={2} fill="url(#isiPengunjung)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.25 }}
          className="bg-white border border-ivory-200 rounded-2xl p-6 min-w-0"
        >
          <div className="flex items-center gap-3 mb-1">
            <Eye size={18} className="text-gold-600" />
            <h3 className="font-display font-bold text-ink-950 text-base">Halaman Terpopuler</h3>
          </div>
          <p className="font-sans text-ink-400 text-xs mb-5">30 hari terakhir</p>
          {stat.halaman_populer.length === 0 ? (
            <p className="font-sans text-sm text-ink-400">Belum ada kunjungan tercatat.</p>
          ) : (
            <ol className="space-y-3.5">
              {stat.halaman_populer.map(h => (
                <li key={h.path}>
                  <div className="flex items-baseline justify-between gap-3 font-sans text-sm">
                    <span className="text-ink-800 truncate" title={h.path}>{h.label}</span>
                    <span className="text-ink-500 tabular-nums shrink-0">{h.tayangan.toLocaleString()}×</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-ivory-100 overflow-hidden">
                    <div className="h-full rounded-full bg-gold-500" style={{ width: `${(h.tayangan / maxTayangan) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </motion.div>
      </div>

      <RekapPengunjung />
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AdminDashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState<AdminDashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<AdminDashboard>('/admin/dashboard')
      .then(res => setData(res.data))
      .catch(() => setError('Gagal memuat data dashboard.'))
      .finally(() => setLoading(false))
  }, [])

  const firstName = user?.name?.split(' ')[0] || user?.name || 'Admin'

  // Surplus / defisit dihitung dari pemasukan − pengeluaran (terminologi baru)
  const surplus = data
    ? surplusData(data.ringkasan_keuangan.total_pemasukan, data.ringkasan_keuangan.total_pengeluaran)
    : surplusData(0, 0)

  // Siapkan data chart
  const chartData = (data?.chart_bulanan || []).map(d => ({
    // Label dengan tahun 2 digit (mis. "Jan 26") — rentang 12 bulan bisa melewati pergantian tahun
    name: `${NAMA_BULAN[d.bulan - 1] || `Bulan ${d.bulan}`} ${String(d.tahun).slice(-2)}`,
    Pemasukan: Number(d.total_pemasukan),
    Pengeluaran: Number(d.total_pengeluaran),
  }))

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* ── Breadcrumb ──────────────────────────────────────── */}
        <motion.nav
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease }}
          className="flex items-center gap-2 font-sans text-xs text-ink-400"
        >
          <span>Admin</span>
          <ChevronRight size={12} />
          <span className="text-ink-700 font-medium">Dashboard</span>
        </motion.nav>

        {/* ── Welcome Section ──────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
          className="bg-white border border-ivory-200 rounded-2xl p-6 sm:p-8 relative overflow-hidden"
        >
          <div className="absolute -top-16 -right-16 w-40 h-40 bg-gold-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-ivory-200/50 rounded-full blur-xl pointer-events-none" />

          <div className="relative">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <h1 className="font-display font-bold text-ink-950 text-2xl sm:text-3xl">
                    Selamat Datang, {firstName}
                  </h1>
                  <Sparkles size={20} className="text-gold-500 shrink-0" />
                </div>
                <div className="flex items-center gap-3 mt-1.5">
                  <p className="font-sans text-ink-400 text-sm">{today}</p>
                  <span className="w-1 h-1 rounded-full bg-ivory-300" />
                  <span className="role-badge">Administrator</span>
                </div>
              </div>
              <Link
                to="/admin/laporan-keuangan"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gold-600 text-white text-sm font-medium hover:bg-gold-700 transition-colors shadow-sm"
              >
                <Wallet size={16} />
                Kelola Keuangan
              </Link>
            </div>
          </div>
        </motion.div>

        {/* ── Loading ──────────────────────────────────────────── */}
        {loading && (
          <div className="flex items-center gap-3 text-ink-400 font-sans text-sm">
            <div className="w-5 h-5 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
            Memuat data...
          </div>
        )}

        {/* ── Error ────────────────────────────────────────────── */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 font-sans text-sm">
            {error}
          </div>
        )}

        {data && (
          <>
            {/* ── Stat Cards ──────────────────────────────────────── */}
            <div>
              <h2 className="font-display font-bold text-ink-950 text-lg mb-4">Ringkasan Data</h2>
              {/* 7 kolom penuh hanya di layar ≥2xl (1536px+); di layar lebih kecil
                  kartu stat dibagi 2 baris agar label (e.g. "PENGURUS") tidak
                  keluar dari kotak. min-w-0 + truncate di StatCard menjaga teks
                  tetap di dalam kartu di semua ukuran layar. */}
              {/* Urutan kartu DISAMAKAN dengan urutan menu admin / landing page:
                  Pengurus → Jadwal → Komisi → Bidang → Berita → Galeri → Member */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-7 gap-4">
                <StatCard icon={<UserCheck size={22} />} label="Staff" value={data.total_pengurus} color="bg-gold-50 text-gold-600" delay={0} />
                <StatCard icon={<CalendarDays size={22} />} label="Jadwal" value={data.total_jadwal} color="bg-gold-50/80 text-gold-600" delay={0.06} />
                <StatCard icon={<Building2 size={22} />} label="Komisi" value={data.total_komisi} color="bg-gold-50 text-gold-600" delay={0.12} />
                <StatCard icon={<LayoutList size={22} />} label="Bidang" value={data.total_bidang} color="bg-ivory-200 text-ink-600" delay={0.16} />
                <StatCard icon={<Newspaper size={22} />} label="Berita" value={data.total_berita} color="bg-ivory-200 text-ink-600" delay={0.2} />
                <StatCard icon={<Images size={22} />} label="Album" value={data.total_album} color="bg-ivory-300 text-ink-700" delay={0.24} />
                <StatCard icon={<Users size={22} />} label="Member" value={data.total_member} color="bg-gold-50/60 text-gold-600" delay={0.28} to="/admin/member" />
              </div>
            </div>

            {/* ── Pengunjung Website ──────────────────────────────── */}
            <StatistikPengunjungSection />

            {/* ── Quick Actions ───────────────────────────────────── */}
            <div>
              <h2 className="font-display font-bold text-ink-950 text-lg mb-4">Aksi Cepat</h2>
              {/* Urutan aksi DISAMAKAN dengan urutan menu admin / landing page */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <QuickAction
                  icon={<Plus size={16} className="text-gold-600" />}
                  label="Tambah Staff"
                  to="/admin/pengurus"
                  color="bg-gold-50/80"
                  delay={0.05}
                />
                <QuickAction
                  icon={<CalendarDays size={16} className="text-gold-600" />}
                  label="Tambah Jadwal"
                  to="/admin/jadwal/create"
                  color="bg-gold-50/80"
                  delay={0.1}
                />
                <QuickAction
                  icon={<Building2 size={16} className="text-gold-600" />}
                  label="Tambah Komisi"
                  to="/admin/komisi"
                  color="bg-gold-50"
                  delay={0.15}
                />
                <QuickAction
                  icon={<LayoutList size={16} className="text-emerald-600" />}
                  label="Tambah Bidang"
                  to="/admin/bidang"
                  color="bg-emerald-50"
                  delay={0.2}
                />
                <QuickAction
                  icon={<Newspaper size={16} className="text-gold-600" />}
                  label="Tambah Berita"
                  to="/admin/berita"
                  color="bg-gold-50"
                  delay={0.25}
                />
                <QuickAction
                  icon={<Images size={16} className="text-ink-600" />}
                  label="Tambah Album"
                  to="/admin/galeri"
                  color="bg-ivory-200"
                  delay={0.3}
                />
                <QuickAction
                  icon={<Wallet size={16} className="text-ink-600" />}
                  label="Atur Keuangan"
                  to="/admin/laporan-keuangan"
                  color="bg-ivory-200"
                  delay={0.35}
                />
                <QuickAction
                  icon={<Users size={16} className="text-gold-600" />}
                  label="Kelola Member"
                  to="/admin/member"
                  color="bg-gold-50/80"
                  delay={0.4}
                />
                <QuickAction
                  icon={<Info size={16} className="text-gold-600" />}
                  label="Informasi Gereja"
                  to="/admin/informasi-gereja"
                  color="bg-gold-50"
                  delay={0.45}
                />
              </div>
            </div>

            {/* ── Grafik Keuangan Bulanan ───────────────────────── */}
            {chartData.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease, delay: 0.2 }}
                className="bg-white border border-ivory-200 rounded-2xl p-6"
              >
                <div className="flex items-center gap-3 mb-1">
                  <BarChart3 size={20} className="text-gold-600" />
                  <h2 className="font-display font-bold text-ink-950 text-xl">Grafik Keuangan Bulanan</h2>
                </div>
                <p className="font-sans text-ink-400 text-xs mb-6">
                  Perbandingan pemasukan dan pengeluaran per bulan (12 bulan terakhir)
                </p>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} barGap={4} barCategoryGap="20%">
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0ede5" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 12, fill: '#8c887d' }}
                        axisLine={{ stroke: '#e3dfd5' }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#8c887d' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v: number) => v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}jt` : v >= 1000 ? `${(v / 1000).toFixed(0)}rb` : `${v}`}
                      />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f7f5f0' }} />
                      <Legend
                        wrapperStyle={{ fontSize: 12, paddingTop: 12 }}
                        iconType="circle"
                        iconSize={8}
                      />
                      <Bar
                        dataKey="Pemasukan"
                        fill="#c89116"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={36}
                      />
                      <Bar
                        dataKey="Pengeluaran"
                        fill="#ef4444"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={36}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            )}

            {/* ── Ringkasan Keuangan ────────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease, delay: 0.25 }}
              className="bg-white border border-ivory-200 rounded-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-1">
                <Wallet size={20} className="text-gold-600" />
                <h2 className="font-display font-bold text-ink-950 text-xl">Ringkasan Keuangan</h2>
              </div>
              <p className="font-sans text-ink-400 text-xs mb-5">
                Rekap total pemasukan, pengeluaran, dan surplus bulan ini
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <KeuanganCard
                  icon={<TrendingUp size={18} className="text-gold-600" />}
                  label="Total Pemasukan"
                  value={data.ringkasan_keuangan.total_pemasukan}
                  color="bg-gold-50"
                  delay={0.3}
                />
                <KeuanganCard
                  icon={<TrendingDown size={18} className="text-red-600" />}
                  label="Total Pengeluaran"
                  value={data.ringkasan_keuangan.total_pengeluaran}
                  color="bg-red-50"
                  delay={0.35}
                />
                <KeuanganCard
                  icon={<Wallet size={18} className={surplus.isSurplus ? 'text-green-600' : 'text-red-600'} />}
                  label={`${surplus.label} Bulan Ini`}
                  color={surplus.isSurplus ? 'bg-green-50' : 'bg-red-50'}
                  delay={0.4}
                >
                  <div className="mt-1.5">
                    <SurplusBadge masuk={data.ringkasan_keuangan.total_pemasukan} keluar={data.ringkasan_keuangan.total_pengeluaran} />
                  </div>
                </KeuanganCard>
              </div>
            </motion.div>

            {/* ── Recent Items Grid ─────────────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Berita */}
              {data.recent_berita && data.recent_berita.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease, delay: 0.3 }}
                  className="bg-white border border-ivory-200 rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Newspaper size={18} className="text-gold-600" />
                      <h3 className="font-display font-bold text-ink-950 text-base">Berita Terbaru</h3>
                    </div>
                    <Link to="/admin/berita" className="font-sans text-xs text-gold-600 hover:text-gold-700 font-medium transition-colors">
                      Lihat Semua
                    </Link>
                  </div>
                  <div className="space-y-1">
                    {data.recent_berita.slice(0, 5).map(item => (
                      <RecentBeritaRow key={item.id} item={item} />
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Recent Jadwal */}
              {data.recent_jadwal && data.recent_jadwal.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease, delay: 0.35 }}
                  className="bg-white border border-ivory-200 rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <CalendarDays size={18} className="text-gold-600" />
                      <h3 className="font-display font-bold text-ink-950 text-base">Jadwal Terbaru</h3>
                    </div>
                    <Link to="/admin/jadwal" className="font-sans text-xs text-gold-600 hover:text-gold-700 font-medium transition-colors">
                      Lihat Semua
                    </Link>
                  </div>
                  <div className="space-y-1">
                    {/* Sortir (hari → jam) agar daftar jadwal terbaru konsisten dengan halaman lain */}
                    {sortJadwalByHariJam(data.recent_jadwal).slice(0, 5).map(item => (
                      <RecentJadwalRow key={item.id} item={item} />
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  )
}
