import { motion } from 'framer-motion'
import { getImageUrl } from '@/lib/utils'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export interface PersonItem {
  id: number
  nama: string
  foto?: string | null
  jabatan?: string | null
}

/**
 * PersonGrid — grid kartu orang (foto/avatar, nama, jabatan) yang dipakai
 * section "Susunan Pengurus" di halaman Detail Komisi & Detail Bidang.
 * Data fleksibel: terima bentuk { id, nama, foto?, jabatan? }.
 */
export default function PersonGrid({ people, delayBase = 0 }: { people: PersonItem[]; delayBase?: number }) {
  if (people.length === 0) return null

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {people.map((p, i) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: delayBase + i * 0.05, duration: 0.5, ease }}
          className="flex items-center gap-4 p-4 rounded-2xl bg-ivory-50 border border-ivory-200 hover:bg-ivory-100 transition-colors"
        >
          <div className="w-12 h-12 rounded-xl bg-white overflow-hidden shrink-0 flex items-center justify-center shadow-sm">
            {p.foto ? (
              <img src={getImageUrl(p.foto) || ''} alt={p.nama} className="w-full h-full object-cover" />
            ) : (
              <span className="text-lg font-bold text-ink-300">{p.nama.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-sans font-semibold text-ink-950 text-sm truncate">{p.nama}</p>
            {p.jabatan && <p className="font-sans text-ink-400 text-xs truncate">{p.jabatan}</p>}
          </div>
        </motion.div>
      ))}
    </div>
  )
}
