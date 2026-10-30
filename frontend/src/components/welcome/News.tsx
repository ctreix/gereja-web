import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, ChevronRight, AlertTriangle, Megaphone } from 'lucide-react'
import { Link } from 'react-router-dom'
import FadeUp from './FadeUp'
import Label from './Label'
import { NewsSkeleton } from './LoadingSkeleton'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

interface NewsItem {
  id: number
  judul: string
  isi_berita?: string
  kategori?: string
  tanggal: string
  thumbnail?: string
  status?: string
}

const KATEGORI_WARNA: Record<string, string> = {
  Pengumuman: 'bg-gold-50 text-gold-700',
  Event: 'bg-ivory-200 text-ink-600',
  Sosial: 'bg-ivory-300 text-ink-700',
  Misi: 'bg-gold-50/60 text-gold-800',
}

export default function News() {
  const [items, setItems] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<NewsItem[]>('/berita')
      .then(res => setItems(res.data))
      .catch(() => setError('Gagal memuat berita.'))
      .finally(() => setLoading(false))
  }, [])

  const displayItems = loading ? [] : items
  const featured = displayItems[0]
  const rest = displayItems.slice(1, 3)

  return (
    <section id="berita" className="py-16 md:py-20 bg-ivory-100 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        {loading ? <NewsSkeleton /> : (
          <>
            {error && (
              <div className="mb-8 p-4 rounded-2xl bg-gold-50/70 border border-gold-200 text-ink-600 text-sm flex items-center gap-3">
                <AlertTriangle size={16} className="text-gold-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <FadeUp className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
              <div>
                <Label>Berita &amp; Pengumuman</Label>
                <h2 className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em]" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}>
                  Berita <em className="italic gold-text not-italic">Terbaru</em>
                </h2>
              </div>
              <Link to="/berita" className="hidden md:flex items-center gap-2 font-sans text-sm font-semibold text-ink-600 hover:text-gold-700 transition-colors">
                Lihat Semua Berita <ChevronRight size={14} />
              </Link>
            </FadeUp>

            {displayItems.length === 0 ? (
              <div className="text-center py-16">
                <Megaphone size={44} className="mx-auto mb-4 text-ink-300" />
                <p className="font-display font-bold text-ink-950 text-xl mb-2">Belum Ada Berita</p>
                <p className="font-sans text-ink-400 text-sm">Berita dan pengumuman gereja akan tampil di sini setelah diterbitkan.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Berita utama — teks DI LUAR gambar: thumbnail umumnya poster
                      bertulisan, overlay teks menutupinya (terutama di HP).
                      lg+: gambar & teks berdampingan agar kartu tidak terlalu tinggi.
                      Jika hanya 1 berita, kartu dipusatkan (tanpa kolom kanan kosong). */}
                  <Link
                    to={`/berita/${featured.id}`}
                    className={`block ${rest.length ? 'md:col-span-7' : 'md:col-span-12 md:max-w-4xl md:mx-auto md:w-full'}`}
                  >
                    <motion.div
                      initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
                      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.0, ease }}
                      className="h-full rounded-3xl overflow-hidden group cursor-pointer bg-ink-950 flex flex-col lg:flex-row"
                    >
                      {/* Gambar — rasio 3:2 = spesifikasi upload (imageSpecs.berita), tampil utuh.
                          lg+: area gambar setinggi kartu (kartu ikut tinggi kolom kanan bila
                          beritanya 2) — sisa ruang diisi versi blur gambar yang sama, agar tidak
                          ada pita hitam di atas/bawah (revisi 2026-10-30). */}
                      <div className="relative shrink-0 aspect-[3/2] lg:w-[56%] overflow-hidden">
                        {getImageUrl(featured.thumbnail) ? (
                          <>
                            <img src={getImageUrl(featured.thumbnail)!} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-70" />
                            <img src={getImageUrl(featured.thumbnail)!} alt={featured.judul} className="absolute inset-0 w-full h-full object-contain ministry-img" />
                          </>
                        ) : (
                          <div className="absolute inset-0 bg-gradient-to-br from-ink-900 to-ink-950" />
                        )}
                        <div className="absolute top-4 left-4">
                          <span className={`font-sans text-[9.5px] font-bold tracking-[0.2em] uppercase px-3 py-1.5 rounded-full shadow-sm ${KATEGORI_WARNA[featured.kategori || ''] || 'bg-gold-50 text-gold-700'}`}>
                            {featured.kategori || 'Berita'}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col flex-1 min-w-0 p-6 sm:p-7">
                        <div className="flex items-center gap-2 text-white/55 text-xs font-sans mb-3">
                          <Calendar size={12} />
                          {new Date(featured.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </div>
                        <h3 className="font-display text-white font-bold text-[1.45rem] sm:text-[1.6rem] leading-[1.15] mb-3 line-clamp-3">{featured.judul}</h3>
                        {featured.isi_berita && (
                          <p className="font-sans text-white/60 text-sm leading-relaxed line-clamp-3">{featured.isi_berita}</p>
                        )}
                        <div className="flex items-center gap-1.5 text-gold-400 text-[11px] font-bold uppercase tracking-[0.15em] font-sans mt-auto pt-5 group-hover:text-gold-300 transition-colors">
                          Baca <ChevronRight size={12} />
                        </div>
                      </div>
                    </motion.div>
                  </Link>

                  {rest.length > 0 && (
                  <div className="md:col-span-5 space-y-4">
                    {rest.map((item, i) => (
                      <Link key={item.id} to={`/berita/${item.id}`} className="block">
                        <motion.article
                          initial={{ opacity: 0, y: 16 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, delay: i * 0.1, ease }}
                          className="bg-white rounded-2xl p-7 border border-ivory-200 hover:shadow-[0_4px_24px_rgba(18,18,17,0.06)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer group"
                        >
                          <div className="flex items-center gap-2.5 mb-3">
                            <span className={`font-sans text-[9px] font-bold tracking-[0.2em] uppercase px-2 py-1 rounded-full ${KATEGORI_WARNA[item.kategori || ''] || 'bg-gold-50 text-gold-700'}`}>
                              {item.kategori || 'Berita'}
                            </span>
                            <span className="font-sans text-ink-400 text-[10.5px]">
                              {new Date(item.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-ink-950 text-base leading-snug group-hover:text-gold-700 transition-colors mb-2">{item.judul}</h3>
                          {item.isi_berita && (
                            <p className="font-sans text-ink-500 text-xs leading-relaxed line-clamp-2">{item.isi_berita}</p>
                          )}
                        </motion.article>
                      </Link>
                    ))}
                  </div>
                  )}
                </div>

                <div className="text-center mt-10 md:hidden">
                  <Link to="/berita" className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-ink-600 hover:text-gold-700 transition-colors">
                    Lihat Semua Berita <ChevronRight size={14} />
                  </Link>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </section>
  )
}
