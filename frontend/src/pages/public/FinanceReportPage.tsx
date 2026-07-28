import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Calendar, ChevronRight } from 'lucide-react'
import { TablePageSkeleton } from '@/components/PageSkeleton'
import ExploreNav from '@/components/ExploreNav'
import PublicLayout from '@/components/PublicLayout'
import api from '@/lib/api'
import { formatRupiah } from '@/lib/utils'
import type { LaporanKeuangan } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function FinanceReportPage() {
  useEffect(() => {
    document.title = 'Laporan Keuangan - Gereja DSCM Batu'
  }, [])

  const [laporan, setLaporan] = useState<LaporanKeuangan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<LaporanKeuangan[]>('/laporan-keuangan')
      .then(res => setLaporan(res.data.filter(l => l.status === 'publish')))
      .catch(() => setLaporan([]))
      .finally(() => setLoading(false))
  }, [])

  const totalPemasukan = laporan.reduce((s, l) => s + l.total_pemasukan, 0)
  const totalPengeluaran = laporan.reduce((s, l) => s + l.total_pengeluaran, 0)
  const saldoKeseluruhan = totalPemasukan - totalPengeluaran

  if (loading) {
    return (
      <PublicLayout>
        <div className="min-h-screen bg-ivory-100 pt-24">
          <TablePageSkeleton rows={5} />
        </div>
      </PublicLayout>
    )
  }

  return (
    <PublicLayout>
      <div className="min-h-screen bg-ivory-100 pt-8 pb-16">
        <div className="max-w-5xl mx-auto px-6 sm:px-12">

          {/* Breadcrumb + Header */}
          <nav className="flex items-center gap-2 text-sm font-sans mb-5">
            <Link to="/" className="text-ink-400 hover:text-gold-600 transition-colors">Beranda</Link>
            <span className="text-ink-300">›</span>
            <span className="text-gold-700 font-medium">Laporan Keuangan</span>
          </nav>
          <div className="flex items-center justify-between mb-12">
            <Link
              to="/"
              className="flex items-center gap-2 font-sans text-sm font-semibold text-gold-700 hover:text-gold-600 transition-colors"
            >
              <ChevronRight className="rotate-180" size={15} /> Kembali ke Beranda
            </Link>
            <span className="font-sans text-[10px] font-bold tracking-[0.22em] uppercase bg-gold-600 text-white px-4 py-2 rounded-xl shadow-[0_4px_16px_rgba(202,145,24,0.25)]">
              Transparansi Resmi Jemaat
            </span>
          </div>

          {/* Section label + title */}
          <div className="section-label text-gold-600 mb-6">Laporan Keuangan Gereja</div>
          <h1
            className="font-display font-bold text-ink-950 leading-tight mb-4"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            Laporan Kas{' '}
            <em className="italic gold-text not-italic">DSCM Batu</em>
          </h1>
          <p className="font-sans text-ink-500 text-base mb-14 max-w-xl leading-[1.8]">
            Transparansi pengelolaan persembahan dan persepuluhan untuk mendukung pelayanan.
          </p>

          {laporan.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-6xl mb-6">📄</div>
              <h2 className="font-display text-3xl font-bold text-ink-950 mb-3">Belum Ada Laporan</h2>
              <p className="font-sans text-ink-500 max-w-md mx-auto leading-relaxed">
                Laporan keuangan akan tampil di sini setelah pengurus gereja menerbitkannya.
              </p>
            </div>
          ) : (
            <>
              {/* Summary card */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease }}
                className="rounded-3xl overflow-hidden shadow-[0_8px_40px_rgba(18,18,17,0.10)] mb-8"
              >
                <div
                  className="p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
                  style={{ background: 'linear-gradient(138deg, #CA9118, #A66E12)' }}
                >
                  <div>
                    <div className="font-sans text-white/60 text-[10.5px] tracking-[0.28em] uppercase mb-2">Kas Bersih Tersedia</div>
                    <div className="font-display text-4xl font-bold text-white leading-none">
                      {formatRupiah(saldoKeseluruhan)}
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <div className="font-sans text-white/50 text-xs mb-2">Total dari {laporan.length} laporan</div>
                    <div className="flex items-center gap-2 justify-end">
                      <span className="relative w-2 h-2 rounded-full bg-white live-dot" />
                      <span className="font-sans text-white text-xs font-semibold">Status: Transparan</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-ivory-200 bg-ivory-50">
                        {['Periode Laporan', 'Total Pemasukan', 'Total Pengeluaran', 'Saldo Bersih'].map(h => (
                          <th key={h} className="py-4 px-7 font-sans text-[10.5px] font-bold uppercase tracking-wider text-ink-400">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {laporan.map((r, i) => (
                        <tr key={r.id} className="border-b border-ivory-100 hover:bg-ivory-50 transition-colors">
                          <td className="py-5 px-7">
                            <div className="flex items-center gap-2.5">
                              <Calendar size={14} className="text-gold-600 shrink-0" />
                              <span className="font-sans font-semibold text-ink-950 text-sm">{r.periode}</span>
                            </div>
                            {r.judul && (
                              <span className="font-sans text-ink-400 text-[11px] block mt-0.5 ml-8">{r.judul}</span>
                            )}
                          </td>
                          <td className="py-5 px-7 font-sans text-sm font-semibold text-gold-700">
                            + {formatRupiah(r.total_pemasukan)}
                          </td>
                          <td className="py-5 px-7 font-sans text-sm text-ink-500">
                            − {formatRupiah(r.total_pengeluaran)}
                          </td>
                          <td className="py-5 px-7 font-sans text-sm font-bold text-ink-950">
                            {formatRupiah(r.saldo)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>

              {/* Legend / keterangan */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2, ease }}
                className="flex flex-wrap items-center gap-8 text-ink-400 text-xs font-sans px-2"
              >
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-gold-600" /> Pemasukan
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-ink-400" /> Pengeluaran
                </span>
                <span>Laporan diverifikasi oleh pengurus gereja DSCM Batu</span>
              </motion.div>
            </>
          )}
        </div>
      </div>

      <ExploreNav />
    </PublicLayout>
  )
}
