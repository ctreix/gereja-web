import { useState, useEffect, useCallback, useMemo, useRef, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Calendar, ChevronRight, TrendingUp, TrendingDown, Search,
  ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, Building2, Zap, Droplets,
  Users, Globe, HeartHandshake, Wrench, Package, HandCoins, Percent, Gift,
  Briefcase, Receipt, Car, Church, Landmark,
  BarChart3, Paperclip, RotateCw, FileText, Eye, Download, type LucideIcon,
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { TablePageSkeleton, DetailPageSkeleton } from '@/components/PageSkeleton'
import ExploreNav from '@/components/ExploreNav'
import PublicLayout from '@/components/PublicLayout'
import SurplusBadge from '@/components/SurplusBadge'
import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus'
import financeApi, { getFinanceNama } from '@/lib/finance'
import { bukaPdf, unduhPdf } from '@/lib/bukaPdf'
import { SITE_NAME } from '@/config/brand'
import { formatRupiah, safeNum, surplusData } from '@/lib/utils'
import { kategoriLabel } from '@/lib/kategoriKeuangan'
import type { LaporanKeuangan, RincianKeuangan, ChartDataResponse } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]
const NAMA_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const NAMA_BULAN_FULL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

const KATEGORI_ICON: Record<string, LucideIcon> = {
  persembahan: HandCoins, perpuluhan: Percent, donasi: Gift, operasional: Building2,
  listrik: Zap, air: Droplets, kegiatan: Users, misi: Globe, sosial: HeartHandshake,
  pemeliharaan: Wrench, lainnya: Package,
  // Kategori format laporan bendahara (revisi 2026-10-22)
  kontribusi_divisi: Users, pemasukan_lain: Package,
  beban_honor: Briefcase, beban_utility: Zap, beban_iuran: Receipt, beban_transportasi: Car,
  beban_kantor: Building2, beban_maintenance: Wrench, beban_penatalayanan: Church,
  beban_partisipasi: Gift, beban_pajak: Landmark, beban_subsidi_divisi: HeartHandshake, beban_lain: Package,
}

const kategoriIcon = (k: string): LucideIcon => KATEGORI_ICON[k] ?? Package

type SortOrder = 'terbaru' | 'terlama' | 'pemasukan' | 'pengeluaran'
const SORT_LABEL: Record<SortOrder, string> = {
  terbaru: 'Terbaru',
  terlama: 'Terlama',
  pemasukan: 'Pemasukan Terbesar',
  pengeluaran: 'Pengeluaran Terbesar',
}

/** Detail laporan boleh membawa field opsional catatan (lampiran PDF: `ada_lampiran`). */
interface LaporanDetailExt { catatan?: string | null }

export default function FinanceReportPage() {
  const location = useLocation()
  const openFromState = (location.state as { openLaporanId?: number } | null)?.openLaporanId

  useEffect(() => { document.title = `Laporan Keuangan - ${SITE_NAME}` }, [])

  const [laporan, setLaporan] = useState<LaporanKeuangan[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [selectedLaporan, setSelectedLaporan] = useState<LaporanKeuangan | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState(false)
  const [initialOpenDone, setInitialOpenDone] = useState(false)

  const [filterTahun, setFilterTahun] = useState<number | 'semua'>('semua')
  const [filterBulan, setFilterBulan] = useState<number | 'semua'>('semua')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOrder, setSortOrder] = useState<SortOrder>('terbaru')
  const [availableYears, setAvailableYears] = useState<number[]>([])
  const [chartData, setChartData] = useState<ChartDataResponse | null>(null)

  // ── Load ────────────────────────────────────────────────────────────────
  // loadingRef: mencegah request bertumpuk (mis. initial load + refetch background).
  const loadingRef = useRef(false)

  const loadAll = useCallback(async (background = false) => {
    if (loadingRef.current) return
    loadingRef.current = true
    // Refetch diam-diam (background) mempertahankan data lama di layar → tanpa flicker.
    if (!background) { setLoading(true); setLoadError(false) }
    try {
      const [listRes, yearsRes] = await Promise.all([
        financeApi.get<LaporanKeuangan[]>('/laporan-keuangan'),
        financeApi.get<number[]>('/laporan-keuangan/years'),
      ])
      setLaporan(listRes.data)
      // Juga dibersihkan saat sukses di mode background → halaman yang
      // sempat error bisa pulih sendiri saat tab kembali aktif.
      setLoadError(false)
      if (yearsRes.data.length > 0) setAvailableYears(yearsRes.data)
    } catch {
      if (!background) setLoadError(true)
    } finally {
      loadingRef.current = false
      if (!background) setLoading(false)
    }
  }, [])

  useEffect(() => { void loadAll() }, [loadAll])

  // ── Efektif tahun: ikuti filter daftar; fallback tahun terbaru ─────────
  const effectiveYear = filterTahun === 'semua'
    ? (availableYears[0] ?? new Date().getFullYear())
    : filterTahun

  const loadChart = useCallback(() => {
    financeApi.get<ChartDataResponse>('/laporan-keuangan/chart', { params: { tahun: effectiveYear } })
      .then(res => setChartData(res.data))
      .catch(() => setChartData(null))
  }, [effectiveYear])

  useEffect(() => { loadChart() }, [loadChart])

  // ── Sinkronisasi saat tab publik kembali aktif ──────────────────────────
  // Data laporan hanya di-fetch saat mount. Jika admin mengubah laporan di
  // panel admin (tab/window lain), halaman ini tetap menampilkan data basi
  // sampai reload manual. useRefetchOnFocus memicu refetch diam-diam (tanpa
  // skeleton) saat tab kembali terlihat / window mendapat focus. Detail yang
  // sedang dibuka juga ikut diperbarui agar rinciannya tidak tertinggal.
  const selectedIdRef = useRef<number | null>(null)
  selectedIdRef.current = selectedLaporan?.id ?? null

  const refreshSilently = useCallback(() => {
    void loadAll(true)
    loadChart()
    const openId = selectedIdRef.current
    if (openId != null) {
      financeApi.get<LaporanKeuangan>(`/laporan-keuangan/${openId}`)
        .then(res => { setSelectedLaporan(res.data); setDetailError(false) })
        .catch(() => { /* gagal: pertahankan data lama yang sudah tampil */ })
    }
  }, [loadAll, loadChart])

  useRefetchOnFocus(refreshSilently)

  // ── Filter + urut (semua laporan di sistem adalah BULANAN) ────────────
  const sortedLaporan = useMemo(() => {
    const arr = [...laporan]
    if (sortOrder === 'pemasukan') {
      arr.sort((a, b) => safeNum(b.total_pemasukan) - safeNum(a.total_pemasukan))
    } else if (sortOrder === 'pengeluaran') {
      arr.sort((a, b) => safeNum(b.total_pengeluaran) - safeNum(a.total_pengeluaran))
    } else {
      arr.sort((a, b) => {
        const diff = (safeNum(b.tahun) - safeNum(a.tahun)) || (safeNum(b.bulan) - safeNum(a.bulan))
        return sortOrder === 'terlama' ? -diff : diff
      })
    }
    return arr
  }, [laporan, sortOrder])

  const visibleLaporan = useMemo(() => sortedLaporan.filter(l => {
    if (filterTahun !== 'semua' && safeNum(l.tahun) !== filterTahun) return false
    if (filterBulan !== 'semua' && safeNum(l.bulan) !== filterBulan) return false
    const q = searchQuery.trim().toLowerCase()
    if (q) {
      const haystack = `${l.periode ?? ''} ${l.judul ?? ''} ${l.deskripsi ?? ''}`.toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  }), [sortedLaporan, filterTahun, filterBulan, searchQuery])

  // ── Ringkasan Tahunan (scope efektif tahun) ────────────────────────────
  const yearLaporan = useMemo(() => laporan.filter(l => safeNum(l.tahun) === effectiveYear), [laporan, effectiveYear])
  const tahunPemasukan = yearLaporan.reduce((s, l) => s + safeNum(l.total_pemasukan), 0)
  const tahunPengeluaran = yearLaporan.reduce((s, l) => s + safeNum(l.total_pengeluaran), 0)
  const tahunSurplus = surplusData(tahunPemasukan, tahunPengeluaran)

  // ── Grafik: hanya bulan berisi data ────────────────────────────────────
  const chartDataFormatted = useMemo(() => {
    const raw = chartData?.data ?? []
    return raw
      .map(d => ({
        name: NAMA_BULAN[(safeNum(d.bulan) - 1) % 12] || `Bulan ${d.bulan}`,
        Pemasukan: safeNum(d.total_pemasukan),
        Pengeluaran: safeNum(d.total_pengeluaran),
      }))
      .filter(d => d.Pemasukan > 0 || d.Pengeluaran > 0)
  }, [chartData])

  // ── Detail ─────────────────────────────────────────────────────────────
  const openDetail = useCallback((item: LaporanKeuangan) => {
    window.scrollTo(0, 0)
    setDetailLoading(true)
    setDetailError(false)
    setSelectedLaporan(item)
    financeApi.get<LaporanKeuangan>(`/laporan-keuangan/${item.id}`)
      .then(res => setSelectedLaporan(res.data))
      .catch(() => setDetailError(true))
      .finally(() => setDetailLoading(false))
  }, [])

  useEffect(() => {
    if (!loading && !initialOpenDone && openFromState && laporan.length > 0) {
      const target = laporan.find(l => l.id === openFromState)
      if (target) openDetail(target)
      setInitialOpenDone(true)
    }
  }, [loading, openFromState, laporan, initialOpenDone, openDetail])

  const closeDetail = () => { setSelectedLaporan(null); window.scrollTo(0, 0) }
  const resetFilters = () => { setFilterTahun('semua'); setFilterBulan('semua'); setSearchQuery(''); setSortOrder('terbaru') }

  // ── Detail view ────────────────────────────────────────────────────────
  if (selectedLaporan) {
    return (
      <DetailView
        laporan={selectedLaporan}
        onBack={closeDetail}
        loading={detailLoading}
        error={detailError}
        onRetry={() => openDetail(selectedLaporan)}
      />
    )
  }

  return (
    <PublicLayout>
      <div className="min-h-screen bg-ivory-100 pt-8 pb-16">
        <div className="max-w-5xl mx-auto px-6 sm:px-12">
          <NavBar />
          {/* Header statis selalu dirender — skeleton hanya untuk area daftar (hindari layout shift) */}
          <PageHeader />

          {loading ? (
            <div className="mt-2"><TablePageSkeleton rows={5} /></div>
          ) : loadError ? (
            <ErrorState onRetry={() => void loadAll()} />
          ) : laporan.length === 0 ? (
            <div className="mt-6">
              <EmptyState title="Belum Ada Laporan" message="Laporan keuangan akan tampil di sini setelah pengurus gereja menerbitkannya."
                actionLabel="Muat Ulang" onAction={() => void loadAll()} actionVariant="primary" />
            </div>
          ) : (
            <>
              {/* ── Toolbar: [Tahun] [Bulan] [Urutan] + pencarian ── */}
              <div className="bg-white rounded-2xl border border-ivory-200 p-3.5 mb-7 shadow-[0_1px_2px_rgba(18,18,17,0.03),0_4px_12px_rgba(18,18,17,0.04)]">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <select
                    aria-label="Filter tahun"
                    value={String(filterTahun)}
                    onChange={e => setFilterTahun(e.target.value === 'semua' ? 'semua' : Number(e.target.value))}
                    className="input-admin !py-2 text-sm hover:border-gold-300 transition-colors"
                  >
                    <option value="semua">Semua Tahun</option>
                    {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                  <select
                    aria-label="Filter bulan"
                    value={String(filterBulan)}
                    onChange={e => setFilterBulan(e.target.value === 'semua' ? 'semua' : Number(e.target.value))}
                    className="input-admin !py-2 text-sm hover:border-gold-300 transition-colors"
                  >
                    <option value="semua">Semua Bulan</option>
                    {NAMA_BULAN_FULL.map((nama, i) => <option key={i + 1} value={i + 1}>{nama}</option>)}
                  </select>
                  <select
                    aria-label="Urutkan laporan"
                    value={sortOrder}
                    onChange={e => setSortOrder(e.target.value as SortOrder)}
                    className="input-admin !py-2 text-sm hover:border-gold-300 transition-colors"
                  >
                    {(Object.keys(SORT_LABEL) as SortOrder[]).map(s => <option key={s} value={s}>{SORT_LABEL[s]}</option>)}
                  </select>
                </div>
                <div className="relative mt-2.5">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" aria-hidden />
                  <input
                    type="search"
                    aria-label="Cari laporan"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Cari laporan…"
                    className="input-admin !py-2 text-sm !pl-9"
                  />
                </div>
              </div>

              {/* ── Daftar laporan ──────────────────────────────────────── */}
              <section aria-label="Daftar laporan keuangan">
                <div className="flex items-center justify-between gap-3 mb-3.5">
                  <SectionTitle>Daftar Laporan Keuangan</SectionTitle>
                  <span className="font-sans text-xs text-ink-500 shrink-0">{visibleLaporan.length} laporan</span>
                </div>

                {visibleLaporan.length === 0 ? (
                  <EmptyState
                    title="Belum Ada Laporan"
                    message="Belum terdapat laporan sesuai filter yang dipilih."
                    actionLabel="Reset Filter"
                    onAction={resetFilters}
                  />
                ) : (
                  <ul className="space-y-2">
                    {visibleLaporan.map((item, i) => (
                      <motion.li key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(0.03 * i, 0.25), ease }} className="group">
                        <div className="bg-white rounded-2xl border border-ivory-200 pl-5 pr-4 py-3 transition-all duration-300 hover:border-gold-300 hover:shadow-[0_8px_24px_rgba(18,18,17,0.06)]">
                          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
                            {/* Kiri: judul + deskripsi + status verifikasi */}
                            <div className="flex-1 min-w-0">
                              <h3 className="font-display font-bold text-ink-950 text-lg leading-snug flex items-center gap-1.5">
                                <Calendar size={13} className="text-gold-600 shrink-0" /> {item.judul}
                              </h3>
                              {item.deskripsi && (
                                <p className="font-sans text-ink-500 text-sm leading-relaxed mt-1 line-clamp-1">{item.deskripsi}</p>
                              )}
                              <span className="inline-flex items-center gap-1 font-sans text-[11px] font-medium text-ink-500 mt-1.5">
                                <ShieldCheck size={11} className="text-green-600" /> Terverifikasi
                              </span>
                            </div>
                            {/* Kanan: pemasukan → pengeluaran → surplus → tombol */}
                            <div className="flex flex-col gap-2.5 w-full lg:w-auto lg:items-end shrink-0">
                              <div className="flex flex-wrap items-end gap-x-6 gap-y-2 w-full lg:w-auto lg:justify-end">
                                <CardStat dotClass="bg-green-600" label="Pemasukan" value={formatRupiah(item.total_pemasukan)} valueClass="text-green-700" />
                                <CardStat dotClass="bg-red-500" label="Pengeluaran" value={formatRupiah(item.total_pengeluaran)} valueClass="text-red-600" />
                                <div className="pt-2"><SurplusBadge masuk={item.total_pemasukan} keluar={item.total_pengeluaran} /></div>
                              </div>
                              <button type="button" onClick={() => openDetail(item)}
                                className="btn-admin-cta w-full lg:w-auto justify-center shrink-0 group/cta active:scale-[0.98]">
                                Lihat Detail <ArrowRight size={13} className="transition-transform duration-200 group-hover/cta:translate-x-0.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                )}
              </section>

              {/* ── Grafik (sekunder, rendah, hanya bulan berisi data) ──── */}
              {chartDataFormatted.length > 0 && availableYears.length > 0 && (
                <section aria-label="Grafik keuangan" className="bg-white rounded-2xl border border-ivory-200 p-5 mt-7">
                  <SectionTitle icon={BarChart3} meta={String(effectiveYear)} className="mb-4">Grafik Keuangan</SectionTitle>
                  <div className="h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartDataFormatted} barGap={2} barCategoryGap="22%" margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#EEE2CF" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#8C8A86' }} axisLine={{ stroke: '#EEE2CF' }} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#8C8A86' }} axisLine={false} tickLine={false} width={56}
                          tickFormatter={(v: number) => v >= 1_000_000 ? `${(v / 1_000_000).toFixed(0)}jt` : v >= 1_000 ? `${(v / 1_000).toFixed(0)}rb` : String(v)} />
                        <Tooltip cursor={{ fill: 'rgba(202,145,24,0.06)' }}
                          contentStyle={{ borderRadius: '12px', border: '1px solid #EEE2CF', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontSize: '12px' }}
                          formatter={(value) => formatRupiah(safeNum(value as number))} />
                        <Bar dataKey="Pemasukan" fill="#CA9118" radius={[4, 4, 0, 0]} maxBarSize={24} />
                        <Bar dataKey="Pengeluaran" fill="#DC2626" radius={[4, 4, 0, 0]} maxBarSize={24} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap items-center gap-5 mt-3 pt-3 border-t border-ivory-100 font-sans text-xs text-ink-500">
                    <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-gold-600" /> Pemasukan</span>
                    <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Pengeluaran</span>
                    <span className="ml-auto hidden sm:inline">Menampilkan bulan yang memiliki data</span>
                  </div>
                </section>
              )}

              {/* ── Ringkasan Tahunan ───────────────────────────────────── */}
              {yearLaporan.length > 0 && (
                <section aria-label="Ringkasan tahunan" className="mt-6">
                  <SectionTitle meta={String(effectiveYear)} className="mb-3.5">Ringkasan Tahunan</SectionTitle>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <SummaryCard icon={TrendingUp} label="Total Pemasukan" value={formatRupiah(tahunPemasukan)}
                      iconClass="bg-green-50 text-green-600" valueClass="text-green-700" />
                    <SummaryCard icon={TrendingDown} label="Total Pengeluaran" value={formatRupiah(tahunPengeluaran)}
                      iconClass="bg-red-50 text-red-600" valueClass="text-red-600" />
                    <SummaryCard icon={tahunSurplus.isSurplus ? TrendingUp : TrendingDown}
                      label={tahunSurplus.label} value={formatRupiah(Math.abs(tahunSurplus.net))}
                      caption={tahunSurplus.isSurplus ? 'Pemasukan lebih besar daripada pengeluaran.' : 'Pengeluaran lebih besar daripada pemasukan.'}
                      iconClass={tahunSurplus.isSurplus ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}
                      valueClass={tahunSurplus.isSurplus ? 'text-green-700' : 'text-red-600'} />
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
      <ExploreNav />
    </PublicLayout>
  )
}

// ─── Header ────────────────────────────────────────────────────────────────

function NavBar() {
  return (
    <>
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-sans mb-4">
        <Link to="/" className="text-ink-500 hover:text-gold-600 transition-colors">Beranda</Link>
        <span className="text-ink-300">›</span>
        <span className="text-gold-700 font-medium">Laporan Keuangan</span>
      </nav>
      <div className="flex items-center justify-between gap-4 mb-6">
        <Link to="/" className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-gold-700 hover:text-gold-600 transition-colors">
          <ChevronRight className="rotate-180" size={15} /> Kembali ke Beranda
        </Link>
        <span className="hidden sm:inline-flex items-center gap-1.5 font-sans text-[10px] font-bold tracking-[0.2em] uppercase bg-gold-100 text-gold-900 px-4 py-2 rounded-xl border border-gold-200">
          <ShieldCheck size={12} /> Transparansi Resmi Jemaat
        </span>
      </div>
    </>
  )
}

function PageHeader() {
  // Revisi klien (2026-10-26): sapaan untuk jemaat yang login
  const nama = getFinanceNama()
  return (
    <header className="mb-7">
      {nama && (
        <p className="font-sans text-ink-600 text-base mb-3">
          Selamat datang, <strong className="font-semibold text-gold-700">{nama}</strong>
        </p>
      )}
      <h1 className="font-display font-bold text-ink-950 leading-tight tracking-[-0.01em]" style={{ fontSize: 'clamp(2.1rem, 4.5vw, 3rem)' }}>
        Laporan <em className="italic gold-text not-italic">Keuangan</em>
      </h1>
      <p className="font-sans text-ink-500 text-[0.95rem] mt-3 max-w-xl leading-[1.8]">
        Seluruh laporan keuangan gereja disajikan terbuka dan mudah dipahami bagi seluruh jemaat.
      </p>
      <div className="inline-flex items-center gap-2 mt-4 px-3.5 py-2 rounded-full bg-gold-50 border border-gold-200 font-sans text-xs font-medium text-gold-900">
        <CheckCircle2 size={14} className="text-green-600 shrink-0" />
        Seluruh laporan telah diverifikasi oleh pengurus gereja.
      </div>
    </header>
  )
}

// ─── Card stat & summary ───────────────────────────────────────────────────

function CardStat({ dotClass, label, value, valueClass }: { dotClass: string; label: string; value: string; valueClass: string }) {
  return (
    <div className="min-w-[7rem]">
      <p className="flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-wide text-ink-500">
        <span aria-hidden className={`w-2 h-2 rounded-full ${dotClass}`} />
        {label}
      </p>
      <p className={`font-sans font-semibold text-[16px] sm:text-[17px] lg:text-[18px] mt-1 tabular-nums leading-none ${valueClass}`}>{value}</p>
    </div>
  )
}

// ─── Judul section konsisten (aksi emas + ikon opsional + meta) ─────────────

interface SectionTitleProps {
  children: ReactNode
  icon?: LucideIcon
  meta?: string
  className?: string
}

function SectionTitle({ children, icon: Icon, meta, className = '' }: SectionTitleProps) {
  return (
    <h2 className={`font-display font-bold text-ink-950 text-lg md:text-xl flex items-center gap-2.5 ${className}`}>
      <span className="w-1 h-5 rounded-full bg-gradient-to-b from-gold-500 to-gold-700 shrink-0" aria-hidden />
      {Icon && <Icon size={17} className="text-gold-600" />}
      <span className="min-w-0">{children}</span>
      {meta && <span className="font-sans text-xs font-medium text-ink-500 tabular-nums">· {meta}</span>}
    </h2>
  )
}

interface SummaryCardProps {
  icon: LucideIcon
  label: string
  value: string
  caption?: string
  iconClass: string
  valueClass: string
}

function SummaryCard({ icon: Icon, label, value, caption, iconClass, valueClass }: SummaryCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-ivory-200 p-4 flex items-center gap-3.5 transition-all duration-200 hover:border-gold-300 hover:shadow-[0_4px_14px_rgba(18,18,17,0.05)]">
      <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconClass}`}><Icon size={18} /></span>
      <div className="min-w-0">
        <p className="font-sans text-[11px] text-ink-500 uppercase tracking-wider font-medium">{label}</p>
        <p className={`font-sans font-semibold text-[16px] sm:text-[17px] lg:text-[18px] mt-0.5 truncate tabular-nums leading-none ${valueClass}`}>{value}</p>
        {caption && <p className="font-sans text-[11px] text-ink-400 mt-0.5">{caption}</p>}
      </div>
    </div>
  )
}

// ─── Empty & Error ─────────────────────────────────────────────────────────

function EmptyIllustration() {
  return (
    <div className="relative mx-auto w-24 h-24 mb-5" aria-hidden>
      <div className="absolute inset-0 rounded-3xl bg-gold-100/70 rotate-6" />
      <div className="absolute inset-0 rounded-3xl bg-white border border-ivory-200 -rotate-3 flex items-center justify-center shadow-sm">
        <FileText size={30} className="text-gold-600" />
      </div>
      <span className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-gradient-to-br from-gold-500 to-gold-700 text-white flex items-center justify-center shadow-md">
        <HandCoins size={16} />
      </span>
    </div>
  )
}

interface EmptyStateProps {
  title: string
  message: string
  actionLabel?: string
  onAction?: () => void
  actionVariant?: 'primary' | 'ghost'
}

function EmptyState({ title, message, actionLabel, onAction, actionVariant = 'ghost' }: EmptyStateProps) {
  return (
    <div className="text-center py-14 px-6 bg-white rounded-2xl border border-ivory-200">
      <EmptyIllustration />
      <h2 className="font-display text-2xl font-bold text-ink-950 mb-2">{title}</h2>
      <p className="font-sans text-ink-500 text-sm max-w-md mx-auto leading-relaxed">{message}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction}
          className={`${actionVariant === 'primary' ? 'btn-admin btn-admin-primary' : 'btn-admin btn-admin-ghost'} mt-5 active:scale-[0.98] transition-all`}>
          {actionVariant === 'primary' && <RotateCw size={14} />}
          {actionLabel}
        </button>
      )}
    </div>
  )
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="text-center py-16 px-6 bg-white rounded-2xl border border-ivory-200">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-red-50 text-red-600 mb-4"><AlertCircle size={24} /></div>
      <h2 className="font-display text-2xl font-bold text-ink-950 mb-2">Gagal Memuat Laporan</h2>
      <p className="font-sans text-ink-500 text-sm max-w-md mx-auto leading-relaxed">Terjadi kendala saat mengambil data laporan keuangan. Silakan coba lagi.</p>
      <button type="button" onClick={onRetry} className="btn-admin btn-admin-primary mt-5 active:scale-[0.98] transition-all">Coba Lagi</button>
    </div>
  )
}

// ─── Detail ────────────────────────────────────────────────────────────────

interface DetailViewProps {
  laporan: LaporanKeuangan
  onBack: () => void
  loading: boolean
  error: boolean
  onRetry: () => void
}

function DetailView({ laporan, onBack, loading, error, onRetry }: DetailViewProps) {
  const rincian = laporan.rincian || []
  const pemasukanAgg = aggregateKategori(rincian, 'pemasukan')
  const pengeluaranAgg = aggregateKategori(rincian, 'pengeluaran')
  const totalMasuk = pemasukanAgg.reduce((s, [, j]) => s + j, 0)
  const totalKeluar = pengeluaranAgg.reduce((s, [, j]) => s + j, 0)
  const surplus = surplusData(laporan.total_pemasukan, laporan.total_pengeluaran)
  const ext = laporan as unknown as LaporanDetailExt
  const catatan = ext.catatan
  const [gagalPdf, setGagalPdf] = useState(false)
  // PDF resmi disimpan privat di backend → diambil dengan token finance (blob)
  const ambilPdf = async () => (await financeApi.get<Blob>(`/laporan-keuangan/${laporan.id}/lampiran`, { responseType: 'blob' })).data
  const lihatPdf = () => {
    setGagalPdf(false)
    bukaPdf(ambilPdf).catch(() => setGagalPdf(true))
  }
  const [mengunduh, setMengunduh] = useState(false)
  const downloadPdf = () => {
    setGagalPdf(false); setMengunduh(true)
    unduhPdf(ambilPdf, laporan.lampiran_nama || `Laporan Keuangan ${laporan.periode}.pdf`)
      .catch(() => setGagalPdf(true))
      .finally(() => setMengunduh(false))
  }

  return (
    <PublicLayout>
      <div className="min-h-screen bg-ivory-100 pt-8 pb-16">
        <div className="max-w-5xl mx-auto px-6 sm:px-12">
          <button type="button" onClick={onBack}
            className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-gold-700 hover:text-gold-600 transition-colors mb-7">
            <ChevronRight className="rotate-180" size={15} /> Kembali ke Daftar Laporan
          </button>

          {loading ? (
            <DetailPageSkeleton />
          ) : error ? (
            <div className="text-center py-16 px-6 bg-white rounded-2xl border border-ivory-200">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-red-50 text-red-600 mb-4"><AlertCircle size={24} /></div>
              <h2 className="font-display text-2xl font-bold text-ink-950 mb-2">Detail Tidak Tersedia</h2>
              <p className="font-sans text-ink-500 text-sm max-w-sm mx-auto leading-relaxed">Gagal memuat rincian laporan ini. Silakan coba kembali.</p>
              <button type="button" onClick={onRetry} className="btn-admin btn-admin-primary mt-5">Coba Lagi</button>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gold-600 via-gold-700 to-gold-800 p-6 md:p-8 text-white mb-7">
                <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-white/10 pointer-events-none" />
                <div className="relative">
                  <p className="font-sans text-gold-100 text-[10px] uppercase tracking-[0.25em] font-bold mb-1.5">Laporan Keuangan</p>
                  <h1 className="font-display font-bold text-3xl md:text-4xl leading-tight">{laporan.periode}</h1>
                  <p className="font-sans text-white/90 text-sm mt-1.5">Laporan Bulanan</p>
                  <div className="flex flex-wrap items-center gap-2.5 mt-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-gold-800 font-sans text-[11px] font-semibold">
                      <ShieldCheck size={12} /> Diverifikasi Pengurus Gereja
                    </span>
                    <SurplusBadge masuk={laporan.total_pemasukan} keluar={laporan.total_pengeluaran} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
                    <HeaderStat label="Total Pemasukan" value={formatRupiah(laporan.total_pemasukan)} valueClass="text-green-700" />
                    <HeaderStat label="Total Pengeluaran" value={formatRupiah(laporan.total_pengeluaran)} valueClass="text-red-600" />
                    <HeaderStat label={surplus.label} value={formatRupiah(Math.abs(surplus.net))}
                      valueClass={surplus.isSurplus ? 'text-green-700' : 'text-red-600'} />
                  </div>
                </div>
              </div>

              {/* Ringkasan */}
              {laporan.deskripsi && (
                <section aria-label="Ringkasan laporan" className="bg-white rounded-2xl border border-ivory-200 p-6 mb-6">
                  <h2 className="font-display font-bold text-ink-950 text-lg mb-2 flex items-center gap-2"><span className="w-1 h-4 rounded-full bg-gradient-to-b from-gold-500 to-gold-700" aria-hidden /> Ringkasan Laporan</h2>
                  <p className="font-sans text-ink-500 text-sm leading-relaxed whitespace-pre-line">{laporan.deskripsi}</p>
                </section>
              )}

              {/* Rincian */}
              <div className="grid lg:grid-cols-2 gap-5 mb-6">
                <section aria-label="Rincian pemasukan" className="bg-white rounded-2xl border border-ivory-200 overflow-hidden">
                  <div className="px-5 py-3.5 bg-green-50/70 border-b border-ivory-200 flex items-center gap-2">
                    <TrendingUp size={15} className="text-green-600" />
                    <h2 className="font-display font-bold text-ink-950">Rincian Pemasukan</h2>
                  </div>
                  {pemasukanAgg.length === 0 ? (
                    <p className="p-6 text-center text-ink-500 text-sm">Tidak ada rincian pemasukan.</p>
                  ) : (
                    <ul className="divide-y divide-ivory-50">
                      {pemasukanAgg.map(([kategori, jumlah]) => {
                        const Icon = kategoriIcon(kategori)
                        const pct = totalMasuk > 0 ? (jumlah / totalMasuk) * 100 : 0
                        return (
                          <li key={kategori} className="flex items-center gap-3 px-5 py-2.5 transition-colors hover:bg-gold-50/40">
                            <span className="w-9 h-9 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0"><Icon size={15} /></span>
                            <span className="flex-1 min-w-0 font-sans font-medium text-ink-900 text-sm">{kategoriLabel(kategori)}</span>
                            <span className="font-sans font-semibold text-green-700 text-sm tabular-nums">{formatRupiah(jumlah)}</span>
                            <span className="w-11 text-right font-sans text-xs text-ink-500 tabular-nums">{pct.toFixed(1)}%</span>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </section>

                <section aria-label="Rincian penggunaan dana" className="bg-white rounded-2xl border border-ivory-200 overflow-hidden">
                  <div className="px-5 py-3.5 bg-red-50/70 border-b border-ivory-200 flex items-center gap-2">
                    <TrendingDown size={15} className="text-red-600" />
                    <h2 className="font-display font-bold text-ink-950">Rincian Penggunaan Dana</h2>
                  </div>
                  {pengeluaranAgg.length === 0 ? (
                    <p className="p-6 text-center text-ink-500 text-sm">Tidak ada rincian pengeluaran.</p>
                  ) : (
                    <ul className="divide-y divide-ivory-50">
                      {pengeluaranAgg.map(([kategori, jumlah]) => {
                        const Icon = kategoriIcon(kategori)
                        const pct = totalKeluar > 0 ? (jumlah / totalKeluar) * 100 : 0
                        return (
                          <li key={kategori} className="px-5 py-2.5 transition-colors hover:bg-gold-50/40">
                            <div className="flex items-center gap-3">
                              <span className="w-9 h-9 rounded-xl bg-gold-50 text-gold-700 flex items-center justify-center shrink-0"><Icon size={15} /></span>
                              <span className="flex-1 min-w-0 font-sans font-medium text-ink-900 text-sm">{kategoriLabel(kategori)}</span>
                              <span className="font-sans font-semibold text-ink-950 text-sm tabular-nums">{formatRupiah(jumlah)}</span>
                              <span className="w-11 text-right font-sans text-xs text-ink-500 tabular-nums">{pct.toFixed(1)}%</span>
                            </div>
                            <div className="ml-12 mt-2 h-1.5 rounded-full bg-ivory-200 overflow-hidden" role="img" aria-label={`${kategoriLabel(kategori)} ${pct.toFixed(0)} persen dari total pengeluaran`}>
                              <div className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-700" style={{ width: `${pct}%` }} />
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </section>
              </div>

              {/* Catatan */}
              {catatan && (
                <section aria-label="Catatan" className="bg-white rounded-2xl border border-ivory-200 p-6 mb-6">
                  <h2 className="font-display font-bold text-ink-950 text-lg mb-2 flex items-center gap-2"><span className="w-1 h-4 rounded-full bg-gradient-to-b from-gold-500 to-gold-700" aria-hidden /> Catatan</h2>
                  <p className="font-sans text-ink-500 text-sm leading-relaxed whitespace-pre-line">{catatan}</p>
                </section>
              )}

              {/* Lampiran PDF laporan resmi — bagian SELALU tampil; kosong bila
                  belum ada PDF (revisi klien 2026-10-22 & 2026-10-28) */}
              <section aria-label="Lampiran" className="bg-white rounded-2xl border border-ivory-200 p-6">
                <h2 className="font-display font-bold text-ink-950 text-lg mb-3 flex items-center gap-2"><span className="w-1 h-4 rounded-full bg-gradient-to-b from-gold-500 to-gold-700" aria-hidden /> <Paperclip size={16} className="text-gold-600" /> Lampiran</h2>
                {laporan.ada_lampiran ? (
                  <>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                      <button type="button" onClick={lihatPdf} title="Buka PDF di tab baru"
                        className="inline-flex items-center gap-2 font-sans text-sm font-medium text-gold-700 hover:text-gold-600 underline underline-offset-4 transition-colors min-w-0">
                        <FileText size={14} className="shrink-0" /> <span className="truncate">{laporan.lampiran_nama || 'Laporan resmi (PDF)'}</span>
                      </button>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={lihatPdf}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gold-300 text-gold-800 hover:bg-gold-50 font-sans text-xs font-semibold transition-colors">
                          <Eye size={13} /> Lihat
                        </button>
                        <button type="button" onClick={downloadPdf} disabled={mengunduh}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gold-600 hover:bg-gold-500 text-white font-sans text-xs font-semibold transition-colors disabled:opacity-60">
                          <Download size={13} /> {mengunduh ? 'Mengunduh…' : 'Unduh'}
                        </button>
                      </div>
                    </div>
                    {gagalPdf && <p className="font-sans text-xs text-red-600 mt-2">PDF gagal dimuat. Coba lagi beberapa saat lagi.</p>}
                  </>
                ) : (
                  <p className="font-sans text-sm text-ink-400">Belum ada lampiran untuk laporan ini.</p>
                )}
              </section>
            </>
          )}
        </div>
      </div>
      <ExploreNav />
    </PublicLayout>
  )
}

function HeaderStat({ label, value, valueClass = 'text-ink-950' }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="bg-white rounded-2xl px-4 py-3 shadow-sm transition-colors hover:bg-gold-50/50">
      <p className="font-sans text-[10px] uppercase tracking-wider font-semibold text-ink-500">{label}</p>
      <p className={`font-sans font-semibold text-[16px] sm:text-[17px] lg:text-[18px] mt-0.5 tabular-nums leading-none ${valueClass}`}>{value}</p>
    </div>
  )
}

// ─── Helpers ───────────────────────────────────────────────────────────────

function aggregateKategori(rincian: RincianKeuangan[], jenis: string): [string, number][] {
  const grouped: Record<string, number> = {}
  rincian.filter(r => r.jenis === jenis).forEach(r => {
    grouped[r.kategori] = (grouped[r.kategori] || 0) + safeNum(r.jumlah)
  })
  return Object.entries(grouped).sort((a, b) => b[1] - a[1])
}
