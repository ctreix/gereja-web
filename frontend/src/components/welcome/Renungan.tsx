import { motion } from 'framer-motion'
import { Calendar, ChevronRight, BookOpen } from 'lucide-react'
import FadeUp from './FadeUp'
import Label from './Label'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

interface RenunganItem {
  id: number
  judul: string
  ringkasan?: string
  tanggal: string
  kategori?: string
}

interface RenunganProps {
  items: RenunganItem[]
  loading?: boolean
}

const FALLBACK_ITEMS: RenunganItem[] = [
  { id: 0, judul: 'Kasih yang Menghidupkan', ringkasan: 'Renungan tentang kasih Allah yang senantiasa memulihkan dan memperbaharui hidup kita setiap hari.', tanggal: '2026-07-27' },
  { id: 1, judul: 'Kuasa Doa di Tengah Kesibukan', ringkasan: 'Menemukan ketenangan di tengah hiruk-pikuk kehidupan melalui doa dan saat teduh pribadi.', tanggal: '2026-07-26' },
  { id: 2, judul: 'Bersyukur di Segala Keadaan', ringkasan: 'Belajar mengucap syukur bukan hanya saat senang, tetapi juga saat menghadapi tantangan hidup.', tanggal: '2026-07-25' },
]

export default function Renungan({ items, loading }: RenunganProps) {
  if (loading) {
    return (
      <section id="articles" className="py-36 md:py-48 bg-white">
        <div className="max-w-7xl mx-auto px-6 sm:px-12">
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-gold-600 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      </section>
    )
  }

  const displayItems = items.length > 0 ? items.slice(0, 3) : FALLBACK_ITEMS

  return (
    <section id="articles" className="py-36 md:py-48 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        <FadeUp className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <Label>Renungan Harian</Label>
            <h2
              className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em]"
              style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}
            >
              Saat Teduh{' '}
              <em className="italic gold-text not-italic">Hari Ini</em>
            </h2>
          </div>
          <p className="font-sans text-ink-500 text-[0.9rem] max-w-xs leading-relaxed">
            Renungan rohani untuk memulai hari Anda bersama firman Tuhan.
          </p>
        </FadeUp>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayItems.map((item, i) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: i * 0.1, ease }}
              className="bg-ivory-100 rounded-3xl p-8 hover:shadow-[0_8px_32px_rgba(18,18,17,0.08)] transition-all duration-400 group cursor-default"
            >
              <div className="w-12 h-12 rounded-2xl bg-gold-50 flex items-center justify-center text-gold-600 mb-6 group-hover:bg-gold-600 group-hover:text-white transition-all duration-400">
                <BookOpen size={20} />
              </div>
              <div className="flex items-center gap-2 text-ink-400 text-xs font-sans mb-3">
                <Calendar size={12} />
                {new Date(item.tanggal).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </div>
              <h3 className="font-display font-bold text-ink-950 text-xl leading-snug mb-4 group-hover:text-gold-700 transition-colors">
                {item.judul}
              </h3>
              {item.ringkasan && (
                <p className="font-sans text-ink-500 text-sm leading-relaxed line-clamp-3">
                  {item.ringkasan}
                </p>
              )}
              <div className="flex items-center gap-1 text-gold-600 text-xs font-bold uppercase tracking-[0.15em] font-sans mt-6 opacity-0 group-hover:opacity-100 transition-all duration-300">
                Baca Renungan <ChevronRight size={12} />
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
