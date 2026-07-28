import { Clock, MapPin, ChevronRight } from 'lucide-react'
import FadeUp from './FadeUp'
import Label from './Label'
import type { JadwalIbadah } from '@/types'

interface ScheduleProps {
  items: JadwalIbadah[]
  loading?: boolean
  error?: string
}

const TAG_COLORS: Record<string, string> = {
  'Ibadah Raya': 'bg-gold-50 text-gold-700',
  'Anak': 'bg-blue-50 text-blue-700',
  'Doa': 'bg-violet-50 text-violet-700',
  'Pemuda': 'bg-emerald-50 text-emerald-700',
  'Wanita': 'bg-rose-50 text-rose-700',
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

const FALLBACK_ITEMS: JadwalIbadah[] = [
  { id: 0, nama_ibadah: 'Ibadah Raya Minggu — Sesi I', hari: 'Setiap Minggu', jam_mulai: '08:00:00', lokasi: 'Sanctuary Utama, Lantai 2', pendeta: '' },
  { id: 1, nama_ibadah: 'Ibadah Raya Minggu — Sesi II', hari: 'Setiap Minggu', jam_mulai: '17:00:00', lokasi: 'Sanctuary Utama, Lantai 2', pendeta: '' },
  { id: 2, nama_ibadah: 'Sekolah Minggu (Joy Kids)', hari: 'Setiap Minggu', jam_mulai: '08:00:00', lokasi: 'Ruang Joy Kids, Lantai 1', pendeta: '' },
  { id: 3, nama_ibadah: 'Doa Pagi & Saat Teduh', hari: 'Senin – Jumat', jam_mulai: '05:00:00', lokasi: 'Ruang Doa & Live Zoom', pendeta: '' },
  { id: 4, nama_ibadah: 'Ibadah Youth & Teenager', hari: 'Setiap Sabtu', jam_mulai: '18:00:00', lokasi: 'Youth Center Hall', pendeta: '' },
  { id: 5, nama_ibadah: 'Persekutuan Komisi Wanita', hari: 'Kamis (Mg 1 & 3)', jam_mulai: '16:00:00', lokasi: 'Ruang Fellowship', pendeta: '' },
]

export default function Schedule({ items, loading, error }: ScheduleProps) {
  const displayItems = (error || items.length === 0) ? FALLBACK_ITEMS : items

  if (loading) {
    return (
      <section id="schedule" className="py-36 md:py-48 bg-ivory-100">
        <div className="max-w-7xl mx-auto px-6 sm:px-12">
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-gold-600 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="schedule" className="py-36 md:py-48 bg-ivory-100">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {displayItems.slice(0, 6).map((item, i) => {
            const tag = getTag(item.nama_ibadah)
            const tagColor = TAG_COLORS[tag] || 'bg-gold-50 text-gold-700'
            return (
              <FadeUp key={item.id || i} delay={i * 0.06}>
                <div className="schedule-card group">
                  <div className="schedule-bar" />
                  <div className="schedule-content flex gap-5">
                    {/* Time column */}
                    <div className="flex flex-col items-center shrink-0">
                      <div className="font-display font-bold text-gold-600 text-[1.6rem] leading-none mt-1">
                        {item.jam_mulai.slice(0, 5)}
                      </div>
                      <div className="font-sans text-ink-400 text-[9.5px] font-bold tracking-[0.2em] uppercase mt-1">
                        WIB
                      </div>
                    </div>
                    {/* Separator */}
                    <div className="w-px bg-ivory-200 shrink-0" />
                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className={`font-sans text-[9.5px] font-bold tracking-[0.2em] uppercase px-2 py-0.5 rounded-full ${tagColor}`}>
                          {tag}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-ink-950 text-[1.15rem] leading-snug mb-4">
                        {item.nama_ibadah}
                      </h3>
                      <div className="flex items-center gap-4 text-ink-400 text-xs font-sans">
                        <span className="flex items-center gap-1.5">
                          <Clock size={12} /> {item.hari}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin size={12} /> {item.lokasi}
                        </span>
                      </div>
                    </div>
                    {/* Arrow */}
                    <div className="hidden sm:flex items-center shrink-0 text-ink-300 group-hover:text-gold-600 transition-colors">
                      <ChevronRight size={18} />
                    </div>
                  </div>
                </div>
              </FadeUp>
            )
          })}
        </div>
      </div>
    </section>
  )
}
