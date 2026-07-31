import { useState, useEffect } from 'react'
import { Calendar, TrendingUp, TrendingDown, Wallet, AlertTriangle, Lock, ChevronRight, CheckCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import FadeUp from './FadeUp'
import Label from './Label'
import api from '@/lib/api'
import { formatRupiah } from '@/lib/utils'
import type { LaporanKeuangan } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function FinancePreview() {
  const [laporan, setLaporan] = useState<LaporanKeuangan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // Hanya tampilkan laporan yang sudah publish
    api.get<LaporanKeuangan[]>('/laporan-keuangan')
      .then(res => setLaporan(res.data))
      .catch(() => setError('Gagal memuat laporan keuangan.'))
      .finally(() => setLoading(false))
  }, [])

  // Ambil maksimal 3 laporan terbaru untuk preview
  const previewItems = laporan.slice(0, 3)

  return (
    <section id="laporan-keuangan" className="py-12 md:py-24 bg-ivory-100 scroll-mt-24">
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
              <div key={i} className="bg-white rounded-2xl p-6 border border-ivory-200 space-y-4">
                <div className="h-5 w-32 bg-ivory-200 rounded animate-pulse" />
                <div className="h-3 w-24 bg-ivory-200 rounded animate-pulse" />
                <div className="space-y-2 pt-3">
                  <div className="h-4 w-full bg-ivory-200 rounded animate-pulse" />
                  <div className="h-4 w-full bg-ivory-200 rounded animate-pulse" />
                  <div className="h-4 w-3/4 bg-ivory-200 rounded animate-pulse" />
                </div>
                <div className="h-10 w-full bg-ivory-200 rounded-xl animate-pulse mt-4" />
              </div>
            ))}
          </div>
        ) : previewItems.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📊</div>
            <p className="font-display font-bold text-ink-950 text-xl mb-2">Belum Ada Laporan Keuangan</p>
            <p className="font-sans text-ink-400 text-sm">Laporan keuangan akan tampil di sini setelah diterbitkan oleh pengurus gereja.</p>
          </div>
        ) : (
          <>
            {/* Grid laporan */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {previewItems.map((item, i) => (
                <FadeUp key={item.id} delay={i * 0.08}>
                  <div className="bg-white rounded-2xl border border-ivory-200 overflow-hidden hover:shadow-[0_8px_32px_rgba(18,18,17,0.08)] hover:-translate-y-0.5 transition-all duration-300">
                    {/* Header */}
                    <div className="p-6 pb-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Calendar size={13} className="text-gold-600" />
                          <span className="font-display font-bold text-ink-950 text-base">
                            {item.periode}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.15em] px-2 py-1 rounded-full bg-green-50 text-green-700 border border-green-200">
                          <CheckCircle size={9} />
                          Publish
                        </span>
                      </div>
                      {item.judul && (
                        <p className="text-ink-400 text-xs font-sans">{item.judul}</p>
                      )}
                      {item.created_at && (
                        <p className="text-ink-300 text-[10px] font-sans mt-1.5">
                          Diterbitkan {new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      )}
                    </div>

                    {/* Divider */}
                    <div className="h-px bg-ivory-200 mx-6" />

                    {/* Keuangan summary */}
                    <div className="px-6 py-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-sans text-green-600 font-semibold">
                          <TrendingUp size={12} /> Pemasukan
                        </span>
                        <span className="font-display font-semibold text-green-700 text-sm">
                          {formatRupiah(item.total_pemasukan)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-sans text-red-600 font-semibold">
                          <TrendingDown size={12} /> Pengeluaran
                        </span>
                        <span className="font-display font-semibold text-red-600 text-sm">
                          {formatRupiah(item.total_pengeluaran)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-ivory-100">
                        <span className="flex items-center gap-1.5 text-xs font-sans text-ink-500 font-semibold">
                          <Wallet size={12} /> Saldo
                        </span>
                        <span className={`font-display font-bold text-sm ${item.saldo >= 0 ? 'text-ink-950' : 'text-red-600'}`}>
                          {formatRupiah(item.saldo)}
                        </span>
                      </div>
                    </div>

                    {/* Lihat Detail button */}
                    <div className="px-6 pb-6">
                      <Link
                        to={{
                          pathname: '/laporan-keuangan',
                        }}
                        state={{ openLaporanId: item.id }}
                        className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-ink-950 text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-gold-700 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(202,145,24,0.25)]"
                      >
                        <Lock size={12} />
                        Lihat Detail
                      </Link>
                      <p className="text-center text-[9px] text-ink-300 font-sans mt-1.5">
                        Perlu login untuk mengakses
                      </p>
                    </div>
                  </div>
                </FadeUp>
              ))}
            </div>

            {/* Link ke halaman lengkap */}
            <div className="text-center mt-12">
              <Link
                to="/laporan-keuangan"
                className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-ink-600 hover:text-gold-700 transition-colors"
              >
                Lihat Semua Laporan <ChevronRight size={14} />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
