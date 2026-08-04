import { Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import FadeUp from './FadeUp'
import Label from './Label'

/**
 * FinancePreview — section "Laporan Keuangan" di landing page.
 *
 * SELALU TERKUNCI: landing page tidak pernah menampilkan data keuangan
 * (untuk siapa pun — termasuk admin dengan session aktif). Backend pun
 * sudah melindungi endpoint /laporan-keuangan, jadi tidak ada data yang
 * bocor lewat preview. Data hanya dapat diakses setelah login khusus
 * finance di halaman /laporan-keuangan.
 */
export default function FinancePreview() {
  return (
    <section id="laporan-keuangan" className="py-16 md:py-20 bg-ivory-100 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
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
            Laporan keuangan gereja yang transparan, dapat diakses oleh pengurus yang telah login.
          </p>
        </FadeUp>

        {/* ── Preview selalu terkunci: landing tidak pernah menampilkan data keuangan ── */}
        <FadeUp>
          <div className="bg-white rounded-2xl border border-ivory-200 overflow-hidden">
            <div className="p-8 md:p-12 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gold-50 border border-gold-200 mb-6">
                <Lock size={26} className="text-gold-600" />
              </div>
              <h3 className="font-display font-bold text-ink-950 text-xl mb-3">
                Laporan Keuangan Terkunci
              </h3>
              <p className="font-sans text-ink-400 text-sm max-w-md mx-auto leading-relaxed mb-8">
                Untuk menjaga transparansi dan akuntabilitas, laporan keuangan gereja
                hanya dapat diakses oleh pengurus yang telah login.
              </p>
              <Link
                to="/laporan-keuangan"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-ink-950 text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-gold-700 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(202,145,24,0.25)]"
              >
                <Lock size={13} />
                Login untuk Melihat
              </Link>
            </div>
          </div>
        </FadeUp>
      </div>
    </section>
  )
}
