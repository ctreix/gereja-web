import { motion } from 'framer-motion'
import { Calendar, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import FadeUp from './FadeUp'
import Label from './Label'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

interface NewsItem {
  id: number
  judul: string
  ringkasan?: string
  kategori?: string
  thumbnail?: string | null
  tanggal: string
}

interface NewsProps {
  items: NewsItem[]
  loading?: boolean
}

const KATEGORI_WARNA: Record<string, string> = {
  Pengumuman: 'bg-indigo-50 text-indigo-700',
  Event: 'bg-amber-50 text-amber-700',
  Sosial: 'bg-emerald-50 text-emerald-700',
  Misi: 'bg-violet-50 text-violet-700',
}

export default function News({ items, loading }: NewsProps) {
  if (loading) {
    return (
      <section id="news" className="py-36 md:py-48 bg-ivory-100">
        <div className="max-w-7xl mx-auto px-6 sm:px-12">
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-gold-600 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      </section>
    )
  }

  // Fallback data
  if (items.length === 0) {
    items = [
      { id: 0, judul: 'Retreat Keluarga DSCM 2026 — Keluarga yang Berdoa dan Berbuah', ringkasan: 'Pendaftaran retreat keluarga akan dibuka mulai bulan September 2026. Tema tahun ini adalah "Keluarga yang Berdoa dan Berbuah" dengan pembicara nasional.', kategori: 'Event', tanggal: '2026-08-15', thumbnail: null },
      { id: 1, judul: 'Program Bakti Sosial — Pengobatan Gratis untuk Warga Batu', ringkasan: 'Bekerja sama dengan Rumah Sakit Baptis, gereja mengadakan pengobatan dan konsultasi kesehatan gratis untuk masyarakat sekitar.', kategori: 'Sosial', tanggal: '2026-08-10', thumbnail: null },
      { id: 2, judul: 'Jadwal Pelayanan Ibadah Natal 2026 Telah Dirilis', ringkasan: 'Panitia Natal telah merilis jadwal lengkap ibadah dan kegiatan Natal 2026. Ajak keluarga dan sahabat untuk hadir.', kategori: 'Pengumuman', tanggal: '2026-08-05', thumbnail: null },
    ]
  }

  const featured = items[0]
  const rest = items.slice(1, 4)

  return (
    <section id="news" className="py-36 md:py-48 bg-ivory-100">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        <FadeUp className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <Label>Berita &amp; Pengumuman</Label>
            <h2
              className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em]"
              style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}
            >
              Berita{' '}
              <em className="italic gold-text not-italic">Terbaru</em>
            </h2>
          </div>
          <Link
            to="/berita"
            className="hidden md:flex items-center gap-2 font-sans text-sm font-semibold text-ink-600 hover:text-gold-700 transition-colors"
          >
            Lihat Semua Berita <ChevronRight size={14} />
          </Link>
        </FadeUp>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Featured */}
          <motion.div
            initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true }}
            transition={{ duration: 1.0, ease }}
            className="md:col-span-7 relative rounded-3xl overflow-hidden group cursor-pointer bg-ink-950"
            style={{ minHeight: 460 }}
          >
            {featured.thumbnail ? (
              <img src={featured.thumbnail} alt={featured.judul}
                className="absolute inset-0 w-full h-full object-cover ministry-img" />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-ink-900 to-ink-950" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/88 via-ink-950/20 to-transparent" />
            <div className="absolute top-6 left-6">
              <span className={`font-sans text-[9.5px] font-bold tracking-[0.2em] uppercase px-3 py-1.5 rounded-full ${KATEGORI_WARNA[featured.kategori || ''] || 'bg-gold-50 text-gold-700'}`}>
                {featured.kategori || 'Berita'}
              </span>
            </div>
            <div className="absolute bottom-8 left-8 right-8">
              <div className="flex items-center gap-2 text-white/40 text-xs font-sans mb-3">
                <Calendar size={12} />
                {new Date(featured.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
              <h3 className="font-display text-white font-bold text-[1.8rem] leading-[1.1] mb-3">{featured.judul}</h3>
              {featured.ringkasan && (
                <p className="font-sans text-white/45 text-sm leading-relaxed line-clamp-2">{featured.ringkasan}</p>
              )}
              <div className="flex items-center gap-1.5 text-gold-400 text-[11px] font-bold uppercase tracking-[0.15em] font-sans mt-5 pt-5 border-t border-white/8">
                Baca <ChevronRight size={12} />
              </div>
            </div>
          </motion.div>

          {/* Side list */}
          <div className="md:col-span-5 space-y-4">
            {rest.map((item, i) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.1, ease }}
                className="bg-white rounded-2xl p-7 border border-ivory-200 hover:shadow-[0_4px_24px_rgba(18,18,17,0.06)] transition-shadow duration-300 cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 mb-3">
                  <span className={`font-sans text-[9px] font-bold tracking-[0.2em] uppercase px-2 py-1 rounded-full ${KATEGORI_WARNA[item.kategori || ''] || 'bg-gold-50 text-gold-700'}`}>
                    {item.kategori || 'Berita'}
                  </span>
                  <span className="font-sans text-ink-400 text-[10.5px]">
                    {new Date(item.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                </div>
                <h3 className="font-display font-bold text-ink-950 text-base leading-snug group-hover:text-gold-700 transition-colors mb-2">
                  {item.judul}
                </h3>
                {item.ringkasan && (
                  <p className="font-sans text-ink-500 text-xs leading-relaxed line-clamp-2">{item.ringkasan}</p>
                )}
              </motion.article>
            ))}
          </div>
        </div>

        <div className="text-center mt-10 md:hidden">
          <Link
            to="/berita"
            className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-ink-600 hover:text-gold-700 transition-colors"
          >
            Lihat Semua Berita <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  )
}
