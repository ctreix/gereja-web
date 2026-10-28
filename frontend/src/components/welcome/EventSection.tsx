import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarHeart, ChevronRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import FadeUp from './FadeUp'
import Label from './Label'
import OrnamenLatar from '@/components/OrnamenLatar'
import { getImageUrl } from '@/lib/utils'
import api from '@/lib/api'
import type { EventGereja } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

/**
 * Event Gereja (revisi klien 2026-10-28) — antara Jadwal & Komisi di beranda.
 * Isi dikelola admin (nama, deskripsi, cover). Section SELALU dirender (ada di
 * menu navigasi) — bila belum ada event, tampil keterangan kosong.
 */
export default function EventSection() {
  const [items, setItems] = useState<EventGereja[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<EventGereja[]>('/event')
      .then(res => setItems(res.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section id="event" className="relative py-16 md:py-20 bg-ink-950 overflow-hidden scroll-mt-24">
      <OrnamenLatar salib={false} />
      <div className="relative max-w-7xl mx-auto px-6 sm:px-12">
        <FadeUp className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div>
            <Label light>Event</Label>
            <h2 className="font-display font-bold text-white leading-[1.08] tracking-[-0.01em]" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}>
              Event <em className="italic gold-text not-italic">Gereja</em>
            </h2>
          </div>
          <p className="font-sans text-white/55 text-[0.9rem] max-w-xs leading-relaxed">
            Ikuti berbagai kegiatan istimewa dan bertumbuh bersama keluarga besar DSCM Batu.
          </p>
        </FadeUp>

        {!loading && items.length === 0 ? (
          <div className="text-center py-14 rounded-3xl border border-white/10 bg-white/[0.03]">
            <CalendarHeart size={44} className="mx-auto mb-4 text-gold-400/70" />
            <p className="font-display font-bold text-white text-xl mb-2">Belum Ada Event</p>
            <p className="font-sans text-white/50 text-sm">Event dan kegiatan istimewa gereja akan tampil di sini.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {items.map((ev, i) => (
              <KartuEvent key={ev.id} ev={ev} i={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function KartuEvent({ ev, i }: { ev: EventGereja; i: number }) {
  const cover = getImageUrl(ev.cover)
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease }}
    >
      <Link to={`/event/${ev.id}`}
        className="group flex flex-col h-full rounded-3xl overflow-hidden bg-white/[0.04] border border-white/10 hover:border-gold-400/50 hover:-translate-y-1 hover:shadow-[0_12px_36px_rgba(202,145,24,0.18)] transition-all duration-300">
        {/* Cover utuh (object-contain) di atas latar blur dirinya sendiri — poster
            potret/persegi/lanskap tidak terpotong */}
        <div className="relative aspect-[4/3] overflow-hidden bg-ink-900">
          {cover ? (
            <>
              <img src={cover} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60" />
              <img src={cover} alt={ev.nama} loading="lazy"
                className="relative w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.03]" />
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gold-700/40 via-ink-900 to-ink-950">
              <Sparkles size={40} className="text-gold-400/70" />
            </div>
          )}
        </div>
        <div className="flex flex-col flex-1 p-6">
          <span className="inline-block w-8 h-0.5 bg-gold-500 mb-3" />
          <h3 className="font-display font-bold text-white text-xl leading-snug mb-2 group-hover:text-gold-300 transition-colors">{ev.nama}</h3>
          {ev.deskripsi && (
            <p className="font-sans text-white/55 text-sm leading-relaxed line-clamp-3 whitespace-pre-line">{ev.deskripsi}</p>
          )}
          <span className="mt-auto pt-5 inline-flex items-center gap-1 text-gold-400 text-[11px] font-bold uppercase tracking-[0.15em]">
            Lihat Detail <ChevronRight size={13} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </motion.div>
  )
}
