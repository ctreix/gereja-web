import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Users, Newspaper, CalendarDays, Building2, Images,
  TrendingUp, TrendingDown, Wallet, ChevronRight,
  Sparkles,
} from 'lucide-react'
import AppLayout from '@/components/AppLayout'
import { useAuth } from '@/contexts/AuthContext'
import api from '@/lib/api'
import { formatRupiah } from '@/lib/utils'
import type { AdminDashboard } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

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
}: {
  icon: React.ReactNode
  label: string
  value: number
  color: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease, delay }}
      className="stat-card"
    >
      <div className={`icon-gold icon-gold-lg ${color}`}>
        {icon}
      </div>
      <div>
        <p className="font-sans text-ink-400 text-xs font-medium uppercase tracking-[0.06em]">{label}</p>
        <p className="font-display font-bold text-ink-950 text-2xl mt-0.5">{value.toLocaleString()}</p>
      </div>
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
}: {
  icon: React.ReactNode
  label: string
  value: number
  color: string
  delay?: number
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
        <p className="font-display font-bold text-ink-950 text-lg mt-0.5 truncate">{formatRupiah(value)}</p>
      </div>
    </motion.div>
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
          {/* Decorative background */}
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
                  <span className="role-badge">
                    Administrator
                  </span>
                </div>
              </div>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                <StatCard icon={<Users size={22} />} label="Jumlah Jemaat" value={data.total_jemaat} color="bg-amber-50 text-amber-600" delay={0} />
                <StatCard icon={<Newspaper size={22} />} label="Jumlah Berita" value={data.total_berita} color="bg-sky-50 text-sky-600" delay={0.05} />
                <StatCard icon={<CalendarDays size={22} />} label="Jumlah Jadwal" value={data.total_jadwal} color="bg-emerald-50 text-emerald-600" delay={0.1} />
                <StatCard icon={<Images size={22} />} label="Jumlah Galeri" value={data.total_album} color="bg-rose-50 text-rose-600" delay={0.15} />
                <StatCard icon={<Building2 size={22} />} label="Jumlah Komisi" value={data.total_komisi} color="bg-violet-50 text-violet-600" delay={0.2} />
              </div>
            </div>

            {/* ── Quick Actions ───────────────────────────────────── */}
            <div>
              <h2 className="font-display font-bold text-ink-950 text-lg mb-4">Aksi Cepat</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <QuickAction
                  icon={<Newspaper size={16} className="text-sky-600" />}
                  label="Tambah Berita"
                  to="/admin/berita"
                  color="bg-sky-50"
                  delay={0.05}
                />
                <QuickAction
                  icon={<CalendarDays size={16} className="text-emerald-600" />}
                  label="Tambah Jadwal"
                  to="/admin/jadwal/create"
                  color="bg-emerald-50"
                  delay={0.1}
                />
                <QuickAction
                  icon={<Images size={16} className="text-rose-600" />}
                  label="Tambah Galeri"
                  to="/admin/galeri"
                  color="bg-rose-50"
                  delay={0.15}
                />
                <QuickAction
                  icon={<Building2 size={16} className="text-violet-600" />}
                  label="Tambah Komisi"
                  to="/admin/komisi"
                  color="bg-violet-50"
                  delay={0.2}
                />
              </div>
            </div>

            {/* ── Ringkasan Keuangan ────────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease, delay: 0.2 }}
              className="bg-white border border-ivory-200 rounded-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-1">
                <Wallet size={20} className="text-gold-600" />
                <h2 className="font-display font-bold text-ink-950 text-xl">Ringkasan Keuangan</h2>
              </div>
              <p className="font-sans text-ink-400 text-xs mb-5">
                Rekap total pemasukan, pengeluaran, dan saldo
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <KeuanganCard
                  icon={<TrendingUp size={18} className="text-emerald-600" />}
                  label="Total Pemasukan"
                  value={data.ringkasan_keuangan.total_pemasukan}
                  color="bg-emerald-50"
                  delay={0.25}
                />
                <KeuanganCard
                  icon={<TrendingDown size={18} className="text-red-600" />}
                  label="Total Pengeluaran"
                  value={data.ringkasan_keuangan.total_pengeluaran}
                  color="bg-red-50"
                  delay={0.3}
                />
                <KeuanganCard
                  icon={<Wallet size={18} className={data.ringkasan_keuangan.saldo >= 0 ? 'text-gold-600' : 'text-red-600'} />}
                  label="Saldo Bersih"
                  value={data.ringkasan_keuangan.saldo}
                  color={data.ringkasan_keuangan.saldo >= 0 ? 'bg-gold-50' : 'bg-red-50'}
                  delay={0.35}
                />
              </div>
            </motion.div>
          </>
        )}
      </div>
    </AppLayout>
  )
}
