import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const LINKS = [
  { name: 'Beranda',         to: '/' },
  { name: 'Berita',          to: '/berita' },
  { name: 'Galeri',          to: '/galeri' },
  { name: 'Komisi',          to: '/komisi' },
  { name: 'Renungan',        to: '/renungan' },
  { name: 'Jadwal Ibadah',   to: '/jadwal' },
  { name: 'Laporan Keuangan', to: '/laporan-keuangan' },
]

export default function ExploreNav() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease }}
      className="max-w-7xl mx-auto px-6 sm:px-12 pb-20"
    >
      <div className="bg-white border border-ivory-200 rounded-3xl p-10 md:p-12 text-center">
        <h3 className="font-display font-bold text-ink-950 text-2xl mb-2">
          Jelajahi Halaman Lain
        </h3>
        <p className="font-sans text-ink-400 text-sm mb-8 max-w-md mx-auto leading-relaxed">
          Temukan informasi lengkap seputar kegiatan dan pelayanan di Gereja DSCM Batu.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {LINKS.map((l, i) => (
            <Link
              key={l.name}
              to={l.to}
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-ivory-100 hover:bg-gold-50 text-ink-600 hover:text-gold-700 font-sans text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5"
            >
              {l.name}
              {l.to !== '/' && <ChevronRight size={13} />}
            </Link>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
