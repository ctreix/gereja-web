import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, ChevronRight, BookOpen, AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'
import FadeUp from './FadeUp'
import Label from './Label'
import { RenunganSkeleton } from './LoadingSkeleton'
import { getRenungan, type RenunganItem } from '@/lib/renunganService'
import { getImageUrl } from '@/lib/utils'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function RenunganSection() {
  const [items, setItems] = useState<RenunganItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getRenungan()
      .then(data => setItems(data))
      .catch(() => setError('Gagal memuat renungan.'))
      .finally(() => setLoading(false))
  }, [])

  const displayItems = loading ? [] : items.slice(0, 3)

  return (
    <section id="renungan" className="py-36 md:py-48 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        {loading ? <RenunganSkeleton /> : (
          <>
            {error && (
              <div className="mb-8 p-4 rounded-2xl bg-gold-50/70 border border-gold-200 text-ink-600 text-sm flex items-center gap-3">
                <AlertTriangle size={16} className="text-gold-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <FadeUp className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
              <div>
                <Label>Renungan Harian</Label>
                <h2 className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em]" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}>
                  Saat Teduh <em className="italic gold-text not-italic">Hari Ini</em>
                </h2>
              </div>
              <p className="font-sans text-ink-500 text-[0.9rem] max-w-xs leading-relaxed">
                Renungan rohani untuk memulai hari Anda bersama firman Tuhan.
              </p>
            </FadeUp>

            {displayItems.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-5xl mb-4">🕯️</div>
                <p className="font-display font-bold text-ink-950 text-xl mb-2">Belum Ada Renungan</p>
                <p className="font-sans text-ink-400 text-sm">Renungan harian akan tampil di sini setelah diterbitkan oleh pengurus gereja.</p>
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {displayItems.map((item, i) => {
                const gambarUrl = getImageUrl(item.gambar)
                return (
                <Link key={item.id} to={`/renungan/${item.id}`} className="block">
                  <motion.div
                    initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, delay: i * 0.1, ease }}
                    className="relative bg-ivory-100 rounded-3xl overflow-hidden hover:shadow-[0_8px_32px_rgba(18,18,17,0.08)] hover:-translate-y-1 transition-all duration-400 group cursor-pointer"
                  >
                    {/* Gambar thumbnail */}
                    {gambarUrl && (
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={gambarUrl}
                          alt={item.judul}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-ivory-100 to-transparent" />
                      </div>
                    )}
                    <div className="p-8">
                      <div className="w-12 h-12 rounded-2xl bg-gold-50 flex items-center justify-center text-gold-600 mb-6 group-hover:bg-gold-600 group-hover:text-white transition-all duration-400">
                        <BookOpen size={20} />
                      </div>
                      <div className="flex items-center gap-2 text-ink-400 text-xs font-sans mb-3">
                        <Calendar size={12} />
                        {new Date(item.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </div>
                      <h3 className="font-display font-bold text-ink-950 text-xl leading-snug mb-4 group-hover:text-gold-700 transition-colors">{item.judul}</h3>
                      {item.ringkasan && (
                        <p className="font-sans text-ink-500 text-sm leading-relaxed line-clamp-3">{item.ringkasan}</p>
                      )}
                      <div className="flex items-center gap-1 text-gold-600 text-xs font-bold uppercase tracking-[0.15em] font-sans mt-6 opacity-0 group-hover:opacity-100 transition-all duration-300">
                        Baca <ChevronRight size={12} />
                      </div>
                    </div>
                  </motion.div>
                </Link>
              )})}
            </div>
            )}

            <div className="text-center mt-14">
              <Link to="/renungan" className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-ink-600 hover:text-gold-700 transition-colors">
                Lihat Semua Renungan <ChevronRight size={14} />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
