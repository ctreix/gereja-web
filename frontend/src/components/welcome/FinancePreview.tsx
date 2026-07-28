import { useState, useEffect } from 'react'
import { ChevronRight, TrendingUp, TrendingDown, Wallet, AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'
import FadeUp from './FadeUp'
import Label from './Label'
import api from '@/lib/api'
import { formatRupiah } from '@/lib/utils'
import type { LaporanKeuangan } from '@/types'

export default function FinancePreview() {
  const [laporan, setLaporan] = useState<LaporanKeuangan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<LaporanKeuangan[]>('/laporan-keuangan')
      .then(res => {
        const published = res.data.filter((l: LaporanKeuangan) => l.status === 'publish')
        setLaporan(published)
      })
      .catch(() => setError('Gagal memuat laporan keuangan.'))
      .finally(() => setLoading(false))
  }, [])

  const totalPemasukan = laporan.reduce((s, l) => s + l.total_pemasukan, 0)
  const totalPengeluaran = laporan.reduce((s, l) => s + l.total_pengeluaran, 0)
  const saldoKeseluruhan = totalPemasukan - totalPengeluaran

  return (
    <section id="laporan-keuangan" className="py-36 md:py-48 bg-ivory-100">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        {/* Error banner */}
        {error && (
          <div className="mb-8 p-4 rounded-2xl bg-gold-50/70 border border-gold-200 text-ink-600 text-sm flex items-center gap-3">
            <AlertTriangle size={16} className="text-gold-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <FadeUp className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <Label>Laporan Keuangan</Label>
            <h2
              className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em]"
              style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}
            >
              Transparansi{' '}
              <em className="italic gold-text not-italic">Keuangan</em>
            </h2>
          </div>
          <p className="font-sans text-ink-500 text-[0.9rem] max-w-xs leading-relaxed">
            Laporan keuangan gereja yang transparan dan dapat diakses oleh seluruh jemaat.
          </p>
        </FadeUp>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl p-8 border border-ivory-200">
                <div className="h-4 w-24 bg-ivory-200 rounded animate-pulse mb-4" />
                <div className="h-10 w-40 bg-ivory-200 rounded animate-pulse" />
              </div>
            ))}
          </div>
        ) : laporan.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📊</div>
            <p className="font-display font-bold text-ink-950 text-xl mb-2">Belum Ada Laporan Keuangan</p>
            <p className="font-sans text-ink-400 text-sm">Laporan keuangan akan tampil di sini setelah diterbitkan oleh pengurus gereja.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FadeUp delay={0}>
              <div className="bg-white rounded-2xl p-8 border border-ivory-200 hover:shadow-[0_8px_32px_rgba(18,18,17,0.08)] hover:-translate-y-0.5 transition-all duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                    <TrendingUp size={20} />
                  </div>
                  <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-ink-400 font-bold">Pemasukan</span>
                </div>
                <div className="font-display font-bold text-ink-950 text-2xl leading-tight">
                  {formatRupiah(totalPemasukan)}
                </div>
                <div className="font-sans text-ink-400 text-xs mt-2">
                  Total dari {laporan.length} laporan
                </div>
              </div>
            </FadeUp>

            <FadeUp delay={0.1}>
              <div className="bg-white rounded-2xl p-8 border border-ivory-200 hover:shadow-[0_8px_32px_rgba(18,18,17,0.08)] hover:-translate-y-0.5 transition-all duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
                    <TrendingDown size={20} />
                  </div>
                  <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-ink-400 font-bold">Pengeluaran</span>
                </div>
                <div className="font-display font-bold text-ink-950 text-2xl leading-tight">
                  {formatRupiah(totalPengeluaran)}
                </div>
                <div className="font-sans text-ink-400 text-xs mt-2">
                  Total dari {laporan.length} laporan
                </div>
              </div>
            </FadeUp>

            <FadeUp delay={0.2}>
              <div className="bg-white rounded-2xl p-8 border border-ivory-200 hover:shadow-[0_8px_32px_rgba(18,18,17,0.08)] hover:-translate-y-0.5 transition-all duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-gold-50 flex items-center justify-center text-gold-600">
                    <Wallet size={20} />
                  </div>
                  <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-ink-400 font-bold">Saldo</span>
                </div>
                <div className={`font-display font-bold text-2xl leading-tight ${saldoKeseluruhan >= 0 ? 'text-ink-950' : 'text-red-600'}`}>
                  {formatRupiah(saldoKeseluruhan)}
                </div>
                <div className="font-sans text-ink-400 text-xs mt-2">
                  {saldoKeseluruhan >= 0 ? 'Positif' : 'Defisit'}
                </div>
              </div>
            </FadeUp>
          </div>
        )}

        <div className="text-center mt-14">
          <Link
            to="/laporan-keuangan"
            className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-ink-600 hover:text-gold-700 transition-colors"
          >
            Lihat Laporan Lengkap <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  )
}
