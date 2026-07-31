import { useEffect, useState } from 'react'
import { Clock, MapPin, ChevronRight, AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'
import FadeUp from './FadeUp'
import Label from './Label'
import { ScheduleSkeleton } from './LoadingSkeleton'
import api from '@/lib/api'
import type { JadwalIbadah } from '@/types'

const TAG_COLORS: Record<string, string> = {
  'Ibadah Raya': 'bg-gold-50 text-gold-700',
  'Anak': 'bg-ivory-200 text-ink-600',
  'Doa': 'bg-gold-50/60 text-gold-800',
  'Pemuda': 'bg-ivory-300 text-ink-700',
  'Wanita': 'bg-gold-50/80 text-gold-700',
}

function getTag(name: string): string {
  const lower = name.toLowerCase()
  if (lower.includes('raya')) return 'Ibadah Raya'
  if (lower.includes('anak') || lower.includes('kids')) return 'Anak'
  if (lower.includes('doa')) return 'Doa'
  if (lower.includes('youth') || lower.includes('pemuda')) return 'Pemuda'
  if (lower.includes('wanita')) return 'Wanita'
  return 'Ibadah Raya'
}

export default function Schedule() {
  const [items, setItems] = useState<JadwalIbadah[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<JadwalIbadah[]>('/jadwal')
      .then(res => setItems(res.data))
      .catch(() => setError('Gagal memuat jadwal ibadah.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section id="jadwal" className="py-12 md:py-24 bg-ivory-100 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        {loading ? <ScheduleSkeleton /> : (
          <>
            {error && (
              <div className="mb-8 p-4 rounded-2xl bg-gold-50/70 border border-gold-200 text-ink-600 text-sm flex items-center gap-3">
                <AlertTriangle size={16} className="text-gold-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <FadeUp className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-18">
              <div>
                <Label>Jadwal Ibadah &amp; Persekutuan</Label>
                <h2
                  className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em]"
                  style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}
                >
                  Jadwal{' '}
                  <em className="italic gold-text not-italic">Ibadah Minggu</em>
                </h2>
              </div>
              <p className="font-sans text-ink-500 text-[0.9rem] max-w-xs leading-relaxed">
                Kami mengundang Anda untuk beribadah dan bersekutu bersama keluarga besar DSCM Batu.
              </p>
            </FadeUp>

            {items.length === 0 ? (
              <div className="col-span-full text-center py-16">
                <div className="text-5xl mb-4">🕊️</div>
                <p className="font-display font-bold text-ink-950 text-xl mb-2">Belum Ada Jadwal Ibadah</p>
                <p className="font-sans text-ink-400 text-sm">Jadwal ibadah akan tampil di sini setelah ditambahkan oleh pengurus gereja.</p>
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {items.slice(0, 3).map((item, i) => {
                const tag = getTag(item.nama_ibadah)
                const tagColor = TAG_COLORS[tag] || 'bg-gold-50 text-gold-700'
                return (
                  <FadeUp key={item.id || i} delay={i * 0.06}>
                    <Link to={`/jadwal/${item.id}`} className="block">
                      <div className="schedule-card group">
                        <div className="schedule-bar" />
                        <div className="schedule-content flex gap-5">
                          <div className="flex flex-col items-center shrink-0">
                            <div className="font-display font-bold text-gold-600 text-[1.6rem] leading-none mt-1">
                              {item.jam_mulai.slice(0, 5)}
                            </div>
                            <div className="font-sans text-ink-400 text-[9.5px] font-bold tracking-[0.2em] uppercase mt-1">WIB</div>
                          </div>
                          <div className="w-px bg-ivory-200 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className={`font-sans text-[9.5px] font-bold tracking-[0.2em] uppercase px-2 py-0.5 rounded-full ${tagColor}`}>
                                {tag}
                              </span>
                            </div>
                            <h3 className="font-display font-bold text-ink-950 text-[1.15rem] leading-snug mb-4">{item.nama_ibadah}</h3>
                            <div className="flex items-center gap-4 text-ink-400 text-xs font-sans">
                              <span className="flex items-center gap-1.5"><Clock size={12} /> {item.hari}</span>
                              <span className="flex items-center gap-1.5"><MapPin size={12} /> {item.lokasi}</span>
                            </div>
                          </div>
                          <div className="hidden sm:flex items-center shrink-0 text-ink-300 group-hover:text-gold-600 transition-colors">
                            <ChevronRight size={18} />
                          </div>
                        </div>
                      </div>
                    </Link>
                  </FadeUp>
                )
              })}
            </div>
            )}

            <div className="text-center mt-14">
              <Link to="/jadwal" className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-ink-600 hover:text-gold-700 transition-colors">
                Lihat Semua Jadwal <ChevronRight size={14} />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
