import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Calendar, ChevronRight, TrendingUp, TrendingDown, Wallet, Filter } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts'
import { TablePageSkeleton, DetailPageSkeleton } from '@/components/PageSkeleton'
import ExploreNav from '@/components/ExploreNav'
import PublicLayout from '@/components/PublicLayout'
import api from '@/lib/api'
import { formatRupiah } from '@/lib/utils'
import type { LaporanKeuangan, RincianKeuangan, ChartDataResponse } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const NAMA_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const NAMA_BULAN_PANJANG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

const KATEGORI_LABEL: Record<string, string> = {
  persembahan: 'Persembahan',
  perpuluhan: 'Perpuluhan',
  donasi: 'Donasi',
  lainnya: 'Lain-lain',
  operasional: 'Operasional',
  listrik: 'Listrik',
  air: 'Air',
  kegiatan: 'Kegiatan',
  misi: 'Misi',
  sosial: 'Sosial',
  pemeliharaan: 'Pemeliharaan',
}

type FilterMode = 'all' | 'year' | 'month'

export default function FinanceReportPage() {
  const location = useLocation()
  const openFromState = (location.state as { openLaporanId?: number } | null)?.openLaporanId

  useEffect(() => {
    document.title = 'Laporan Keuangan - Gereja DSCM Batu'
  }, [])

  // ── State ───────────────────────────────────────────────────────────────
  const [laporan, setLaporan] = useState<LaporanKeuangan[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedLaporan, setSelectedLaporan] = useState<LaporanKeuangan | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [initialOpenDone, setInitialOpenDone] = useState(false)

  // Filter state
  const [filterMode, setFilterMode] = useState<FilterMode>('all')
  const [filterTahun, setFilterTahun] = useState<number>(new Date().getFullYear())
  const [filterBulan, setFilterBulan] = useState<number>(new Date().getMonth() + 1)
  const [availableYears, setAvailableYears] = useState<number[]>([])

  // Chart state
  const [chartData, setChartData] = useState<ChartDataResponse | null>(null)
  const [chartTahun, setChartTahun] = useState<number>(new Date().getFullYear())

  // ── Load data ──────────────────────────────────────────────────────────
  const buildUrl = () => {
    if (filterMode === 'month') return `/laporan-keuangan?bulan=${filterBulan}&tahun=${filterTahun}`
    if (filterMode === 'year') return `/laporan-keuangan?tahun=${filterTahun}`
    return '/laporan-keuangan'
  }

  useEffect(() => {
    setLoading(true)
    api.get<LaporanKeuangan[]>(buildUrl())
      .then(res => setLaporan(res.data))
      .catch(() => setLaporan([]))
      .finally(() => setLoading(false))
  }, [filterMode, filterTahun, filterBulan])

  // Load available years
  useEffect(() => {
    api.get<number[]>('/laporan-keuangan/years')
      .then(res => { if (res.data.length > 0) { setAvailableYears(res.data); setFilterTahun(res.data[0]); setChartTahun(res.data[0]) } })
      .catch(() => {})
  }, [])

  // Jika datang dari landing dengan state openLaporanId, buka detail langsung
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!loading && !initialOpenDone && openFromState && laporan.length > 0) {
      const target = laporan.find(l => l.id === openFromState)
      if (target) {
        openDetail(target)
      }
      setInitialOpenDone(true)
    }
  }, [loading, openFromState, laporan, initialOpenDone])

  // Load chart data
  useEffect(() => {
    api.get<ChartDataResponse>('/laporan-keuangan/chart', { params: { tahun: chartTahun } })
      .then(res => setChartData(res.data))
      .catch(() => setChartData(null))
  }, [chartTahun])

  const [detailError, setDetailError] = useState(false)

  // ── Detail handler ──────────────────────────────────────────────────────
  const openDetail = async (item: LaporanKeuangan) => {
    setDetailLoading(true)
    setDetailError(false)
    // Set selectedLaporan segera dengan data dasar agar DetailView langsung render (loading skeleton)
    setSelectedLaporan(item)
    try {
      const res = await api.get<LaporanKeuangan>(`/laporan-keuangan/${item.id}`)
      setSelectedLaporan(res.data)
    } catch {
      // Jangan set null — biarkan data dasar tampil dengan error banner
      setDetailError(true)
    } finally {
      setDetailLoading(false)
    }
  }

  // ── Computed ────────────────────────────────────────────────────────────
  const totalPemasukan = laporan.reduce((s, l) => s + l.total_pemasukan, 0)
  const totalPengeluaran = laporan.reduce((s, l) => s + l.total_pengeluaran, 0)
  const saldoKeseluruhan = totalPemasukan - totalPengeluaran

  // Chart data transformation
  const chartDataFormatted = chartData?.data.map(d => ({
    name: NAMA_BULAN[d.bulan - 1] || `Bulan ${d.bulan}`,
    Pemasukan: d.total_pemasukan,
    Pengeluaran: d.total_pengeluaran,
  })) || []

  // ── Kategori aggregation for detail ──────────────────────────────────────
  const aggregateKategori = (rincian: RincianKeuangan[], jenis: string) => {
    const grouped: Record<string, number> = {}
    rincian.filter(r => r.jenis === jenis).forEach(r => {
      grouped[r.kategori] = (grouped[r.kategori] || 0) + r.jumlah
    })
    return Object.entries(grouped).sort((a, b) => b[1] - a[1])
  }

  // ── Skeleton ─────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <PublicLayout>
        <div className="min-h-screen bg-ivory-100 pt-24">
          <TablePageSkeleton rows={5} />
        </div>
      </PublicLayout>
    )
  }

  // ── Detail View ──────────────────────────────────────────────────────────
  if (selectedLaporan) {
    return <DetailView laporan={selectedLaporan} onBack={() => setSelectedLaporan(null)} loading={detailLoading} error={detailError} />
  }

  return (
    <PublicLayout>
      <div className="min-h-screen bg-ivory-100 pt-8 pb-16">
        <div className="max-w-6xl mx-auto px-6 sm:px-12">

          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm font-sans mb-5">
            <Link to="/" className="text-ink-400 hover:text-gold-600 transition-colors">Beranda</Link>
            <span className="text-ink-300">›</span>
            <span className="text-gold-700 font-medium">Laporan Keuangan</span>
          </nav>
          <div className="flex items-center justify-between mb-12">
            <Link to="/" className="flex items-center gap-2 font-sans text-sm font-semibold text-gold-700 hover:text-gold-600 transition-colors">
              <ChevronRight className="rotate-180" size={15} /> Kembali ke Beranda
            </Link>
            <span className="font-sans text-[10px] font-bold tracking-[0.22em] uppercase bg-gold-600 text-white px-4 py-2 rounded-xl shadow-[0_4px_16px_rgba(202,145,24,0.25)]">
              Transparansi Resmi Jemaat
            </span>
          </div>

          {/* Title */}
          <div className="section-label text-gold-600 mb-6">Laporan Keuangan Gereja</div>
          <h1 className="font-display font-bold text-ink-950 leading-tight mb-4" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
            Laporan Kas <em className="italic gold-text not-italic">DSCM Batu</em>
          </h1>
          <p className="font-sans text-ink-500 text-base mb-10 max-w-xl leading-[1.8]">
            Transparansi pengelolaan keuangan gereja untuk mendukung pelayanan dan misi.
          </p>

          {/* Summary Cards */}
          {laporan.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}
              className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10"
            >
              <div className="bg-white rounded-2xl p-6 border border-ivory-200 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600 shrink-0"><TrendingUp size={24} /></div>
                <div>
                  <p className="font-sans text-ink-400 text-xs uppercase tracking-wider font-medium">Total Pemasukan</p>
                  <p className="font-display font-bold text-ink-950 text-2xl mt-0.5">{formatRupiah(totalPemasukan)}</p>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-6 border border-ivory-200 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-red-600 shrink-0"><TrendingDown size={24} /></div>
                <div>
                  <p className="font-sans text-ink-400 text-xs uppercase tracking-wider font-medium">Total Pengeluaran</p>
                  <p className="font-display font-bold text-ink-950 text-2xl mt-0.5">{formatRupiah(totalPengeluaran)}</p>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-6 border border-ivory-200 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${saldoKeseluruhan >= 0 ? 'bg-gold-50 text-gold-600' : 'bg-red-50 text-red-600'}`}>
                  <Wallet size={24} />
                </div>
                <div>
                  <p className="font-sans text-ink-400 text-xs uppercase tracking-wider font-medium">Saldo Bersih</p>
                  <p className={`font-display font-bold text-2xl mt-0.5 ${saldoKeseluruhan >= 0 ? 'text-ink-950' : 'text-red-600'}`}>
                    {formatRupiah(saldoKeseluruhan)}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Filters */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1, ease }}
            className="flex flex-wrap items-center gap-4 mb-6"
          >
            <div className="flex items-center gap-2 text-ink-400 text-sm font-sans">
              <Filter size={14} />
              <span className="font-medium">Filter:</span>
            </div>
            <select value={filterMode} onChange={e => setFilterMode(e.target.value as FilterMode)}
              className="input-admin !w-auto !py-1.5 text-sm">
              <option value="all">Semua Laporan</option>
              <option value="year">Per Tahun</option>
              <option value="month">Per Bulan</option>
            </select>
            {filterMode !== 'all' && (
              <select value={filterTahun} onChange={e => setFilterTahun(parseInt(e.target.value))}
                className="input-admin !w-auto !py-1.5 text-sm">
                {availableYears.length > 0 ? availableYears.map(y => <option key={y} value={y}>{y}</option>)
                  : <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>}
              </select>
            )}
            {filterMode === 'month' && (
              <select value={filterBulan} onChange={e => setFilterBulan(parseInt(e.target.value))}
                className="input-admin !w-auto !py-1.5 text-sm">
                {NAMA_BULAN_PANJANG.map((nama, i) => <option key={i + 1} value={i + 1}>{nama}</option>)}
              </select>
            )}
            <span className="text-xs text-ink-400 ml-auto">{laporan.length} laporan ditemukan</span>
          </motion.div>

          {/* ─── Chart ─────────────────────────────────────────────────────── */}
          {chartDataFormatted.length > 0 && laporan.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15, ease }}
              className="bg-white rounded-2xl p-6 md:p-8 border border-ivory-200 mb-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display font-bold text-ink-950 text-lg">Grafik Keuangan Tahunan</h3>
                <select value={chartTahun} onChange={e => setChartTahun(parseInt(e.target.value))}
                  className="input-admin !w-auto !py-1 text-xs">
                  {availableYears.length > 0 ? availableYears.map(y => <option key={y} value={y}>{y}</option>)
                    : <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>}
                </select>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartDataFormatted} barGap={2} barCategoryGap="16%">
                    <CartesianGrid strokeDasharray="3 3" stroke="#EEE2CF" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#8C8A86' }} axisLine={{ stroke: '#EEE2CF' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#8C8A86' }} axisLine={false} tickLine={false}
                      tickFormatter={(v: number) => v >= 1_000_000 ? `${(v / 1_000_000).toFixed(0)}jt` : v >= 1_000 ? `${(v / 1_000).toFixed(0)}rb` : String(v)} />
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: '1px solid #EEE2CF', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                      formatter={(value: number) => formatRupiah(value)} />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                    <Bar dataKey="Pemasukan" fill="#CA9118" radius={[4, 4, 0, 0]} maxBarSize={32} />
                    <Bar dataKey="Pengeluaran" fill="#DC2626" radius={[4, 4, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}

          {/* ─── Laporan List ──────────────────────────────────────────────── */}
          {laporan.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-6xl mb-6">📄</div>
              <h2 className="font-display text-3xl font-bold text-ink-950 mb-3">Belum Ada Laporan</h2>
              <p className="font-sans text-ink-500 max-w-md mx-auto leading-relaxed">
                {filterMode !== 'all'
                  ? `Tidak ada laporan untuk periode yang dipilih.`
                  : 'Laporan keuangan akan tampil di sini setelah pengurus gereja menerbitkannya.'}
              </p>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease }}
              className="space-y-4"
            >
              {laporan.map((item, i) => (
                <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.03, ease }}
                  className="bg-white rounded-2xl border border-ivory-200 overflow-hidden hover:shadow-[0_4px_20px_rgba(18,18,17,0.06)] transition-shadow"
                >
                  <button onClick={() => openDetail(item)} className="w-full text-left p-6 cursor-pointer">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Calendar size={14} className="text-gold-600 shrink-0" />
                          <span className="font-sans font-semibold text-ink-950">{item.periode}</span>
                        </div>
                        {item.judul && <p className="text-ink-400 text-xs mt-0.5 ml-6">{item.judul}</p>}
                      </div>
                      <div className="flex items-center gap-6 shrink-0">
                        <div className="text-right">
                          <p className="font-sans text-[10px] text-green-600 uppercase tracking-wider font-semibold">Pemasukan</p>
                          <p className="font-display font-semibold text-green-700 text-sm">{formatRupiah(item.total_pemasukan)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-sans text-[10px] text-red-600 uppercase tracking-wider font-semibold">Pengeluaran</p>
                          <p className="font-display font-semibold text-red-600 text-sm">{formatRupiah(item.total_pengeluaran)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-sans text-[10px] text-ink-400 uppercase tracking-wider font-semibold">Saldo</p>
                          <p className={`font-display font-bold text-sm ${item.saldo >= 0 ? 'text-ink-950' : 'text-red-600'}`}>
                            {formatRupiah(item.saldo)}
                          </p>
                        </div>
                        <ChevronRight size={16} className="text-ink-300 shrink-0" />
                      </div>
                    </div>
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Legend */}
          {laporan.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3, ease }}
              className="flex flex-wrap items-center gap-8 text-ink-400 text-xs font-sans mt-8 px-2"
            >
              <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-gold-600" /> Pemasukan</span>
              <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Pengeluaran</span>
              <span>Laporan diverifikasi oleh pengurus gereja DSCM Batu</span>
            </motion.div>
          )}
        </div>
      </div>
      <ExploreNav />
    </PublicLayout>
  )
}

// ─── Detail View (rincian) ─────────────────────────────────────────────────

function DetailView({ laporan, onBack, loading, error }: { laporan: LaporanKeuangan; onBack: () => void; loading: boolean; error: boolean }) {
  const rincian = laporan.rincian || []
  const pemasukanAgg = aggregateKategori(rincian, 'pemasukan')
  const pengeluaranAgg = aggregateKategori(rincian, 'pengeluaran')

  return (
    <PublicLayout>
      <div className="min-h-screen bg-ivory-100 pt-8 pb-16">
        <div className="max-w-5xl mx-auto px-6 sm:px-12">

          {/* Back button */}
          <button onClick={onBack} className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-gold-700 hover:text-gold-600 transition-colors mb-8">
            <ChevronRight className="rotate-180" size={15} /> Kembali ke Daftar Laporan
          </button>

          {loading ? (
            <DetailPageSkeleton />
          ) : error ? (
            <div className="bg-white border border-ivory-200 rounded-3xl p-16 text-center">
              <p className="text-6xl mb-4">📄</p>
              <h2 className="font-display font-bold text-ink-950 text-xl mb-2">Detail Tidak Tersedia</h2>
              <p className="font-sans text-ink-400 text-sm max-w-xs mx-auto leading-relaxed">
                Gagal memuat detail laporan. Silakan coba kembali atau pilih laporan lain.
              </p>
              <button onClick={onBack}
                className="mt-6 inline-flex items-center gap-2 font-sans text-sm font-semibold text-gold-700 hover:text-gold-600 transition-colors"
              >
                ← Kembali ke Daftar Laporan
              </button>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="bg-gradient-to-br from-gold-600 to-gold-700 rounded-3xl p-8 md:p-10 text-white mb-8">
                <p className="font-sans text-white/60 text-[10px] uppercase tracking-[0.25em] font-bold mb-2">Laporan Keuangan</p>
                <h1 className="font-display font-bold text-3xl md:text-4xl mb-2">{laporan.periode}</h1>
                {laporan.judul && <p className="text-white/70 text-sm mb-6">{laporan.judul}</p>}
                <div className="flex flex-wrap gap-6">
                  <div>
                    <p className="text-white/50 text-[10px] uppercase tracking-wider font-semibold">Periode</p>
                    <p className="font-semibold text-sm">{laporan.periode}</p>
                  </div>
                  {laporan.bulan && (
                    <div>
                      <p className="text-white/50 text-[10px] uppercase tracking-wider font-semibold">Bulan</p>
                      <p className="font-semibold text-sm">{NAMA_BULAN_PANJANG[laporan.bulan - 1]}</p>
                    </div>
                  )}
                  {laporan.tahun && (
                    <div>
                      <p className="text-white/50 text-[10px] uppercase tracking-wider font-semibold">Tahun</p>
                      <p className="font-semibold text-sm">{laporan.tahun}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Saldo Summary */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                {[
                  { label: 'Saldo Awal', value: laporan.saldo_awal, color: 'text-ink-950' },
                  { label: 'Total Pemasukan', value: laporan.total_pemasukan, color: 'text-green-700' },
                  { label: 'Total Pengeluaran', value: laporan.total_pengeluaran, color: 'text-red-600' },
                  { label: 'Saldo Akhir', value: laporan.saldo, color: laporan.saldo >= 0 ? 'text-gold-700' : 'text-red-600' },
                ].map((s, i) => (
                  <div key={i} className="bg-white rounded-2xl p-5 border border-ivory-200 text-center">
                    <p className="font-sans text-ink-400 text-[10px] uppercase tracking-wider font-semibold mb-1">{s.label}</p>
                    <p className={`font-display font-bold text-xl ${s.color}`}>{formatRupiah(s.value)}</p>
                  </div>
                ))}
              </div>

              {/* Rincian Pemasukan */}
              <div className="bg-white rounded-2xl border border-ivory-200 overflow-hidden mb-6">
                <div className="bg-green-50 px-6 py-4 border-b border-ivory-200">
                  <h2 className="font-display font-bold text-ink-950 text-lg flex items-center gap-2">
                    <TrendingUp size={18} className="text-green-600" />
                    Rincian Pemasukan
                  </h2>
                </div>
                {pemasukanAgg.length === 0 ? (
                  <div className="p-6 text-center text-ink-400 text-sm">Tidak ada rincian pemasukan.</div>
                ) : (
                  <div className="p-6">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-ivory-100">
                          <th className="pb-3 font-sans text-[10px] uppercase tracking-wider text-ink-400 font-semibold">Kategori</th>
                          <th className="pb-3 font-sans text-[10px] uppercase tracking-wider text-ink-400 font-semibold text-right">Jumlah</th>
                          <th className="pb-3 font-sans text-[10px] uppercase tracking-wider text-ink-400 font-semibold text-right w-24">%</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pemasukanAgg.map(([kat, jumlah]) => (
                          <tr key={kat} className="border-b border-ivory-50">
                            <td className="py-3 font-sans text-sm text-ink-900">{KATEGORI_LABEL[kat] || kat}</td>
                            <td className="py-3 font-sans text-sm font-semibold text-green-700 text-right">{formatRupiah(jumlah)}</td>
                            <td className="py-3 text-right">
                              <span className="inline-block text-xs font-semibold text-ink-500 bg-ivory-100 px-2 py-0.5 rounded-full">
                                {laporan.total_pemasukan > 0 ? ((jumlah / laporan.total_pemasukan) * 100).toFixed(1) : '0'}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t-2 border-ivory-200">
                          <td className="py-3 font-sans font-bold text-ink-950">Total Pemasukan</td>
                          <td className="py-3 font-display font-bold text-green-700 text-right">{formatRupiah(laporan.total_pemasukan)}</td>
                          <td className="py-3 text-right font-sans font-bold text-ink-500">100%</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>

              {/* Rincian Pengeluaran */}
              <div className="bg-white rounded-2xl border border-ivory-200 overflow-hidden mb-6">
                <div className="bg-red-50 px-6 py-4 border-b border-ivory-200">
                  <h2 className="font-display font-bold text-ink-950 text-lg flex items-center gap-2">
                    <TrendingDown size={18} className="text-red-600" />
                    Rincian Pengeluaran
                  </h2>
                </div>
                {pengeluaranAgg.length === 0 ? (
                  <div className="p-6 text-center text-ink-400 text-sm">Tidak ada rincian pengeluaran.</div>
                ) : (
                  <div className="p-6">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-ivory-100">
                          <th className="pb-3 font-sans text-[10px] uppercase tracking-wider text-ink-400 font-semibold">Kategori</th>
                          <th className="pb-3 font-sans text-[10px] uppercase tracking-wider text-ink-400 font-semibold text-right">Jumlah</th>
                          <th className="pb-3 font-sans text-[10px] uppercase tracking-wider text-ink-400 font-semibold text-right w-24">%</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pengeluaranAgg.map(([kat, jumlah]) => (
                          <tr key={kat} className="border-b border-ivory-50">
                            <td className="py-3 font-sans text-sm text-ink-900">{KATEGORI_LABEL[kat] || kat}</td>
                            <td className="py-3 font-sans text-sm font-semibold text-red-600 text-right">{formatRupiah(jumlah)}</td>
                            <td className="py-3 text-right">
                              <span className="inline-block text-xs font-semibold text-ink-500 bg-ivory-100 px-2 py-0.5 rounded-full">
                                {laporan.total_pengeluaran > 0 ? ((jumlah / laporan.total_pengeluaran) * 100).toFixed(1) : '0'}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t-2 border-ivory-200">
                          <td className="py-3 font-sans font-bold text-ink-950">Total Pengeluaran</td>
                          <td className="py-3 font-display font-bold text-red-600 text-right">{formatRupiah(laporan.total_pengeluaran)}</td>
                          <td className="py-3 text-right font-sans font-bold text-ink-500">100%</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>

              {/* Deskripsi */}
              {laporan.deskripsi && (
                <div className="bg-white rounded-2xl p-6 border border-ivory-200 mb-6">
                  <p className="font-sans text-ink-500 text-sm leading-relaxed whitespace-pre-line">{laporan.deskripsi}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <ExploreNav />
    </PublicLayout>
  )
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function aggregateKategori(rincian: RincianKeuangan[], jenis: string): [string, number][] {
  const grouped: Record<string, number> = {}
  rincian.filter(r => r.jenis === jenis).forEach(r => {
    grouped[r.kategori] = (grouped[r.kategori] || 0) + r.jumlah
  })
  return Object.entries(grouped).sort((a, b) => b[1] - a[1])
}
