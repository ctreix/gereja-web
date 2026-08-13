import SocialIcon from '@/components/SocialIcon'
import { toWaLink } from '@/lib/utils'

interface ContactActionButtonsProps {
  /**
   * Nomor WhatsApp (mis. "+62 812-3456-7890") atau URL wa.me
   * (mis. "https://wa.me/6281234567890"). Nilai kosong / '#' dianggap tidak
   * tersedia → tombol tidak ditampilkan.
   */
  whatsapp?: string | null
  /** Kelas tambahan untuk wrapper luar — menggantikan jarak default `gap-3` */
  className?: string
}

/**
 * Tombol CTA kontak reusable: SATU tombol WhatsApp (full-width gold).
 *
 * Klik → membuka chat WhatsApp (target blank). Nomor yang diketik admin
 * ditampilkan di tombol sebagai informasi sekunder. Mengembalikan `null`
 * jika nomor/URL WhatsApp tidak tersedia.
 *
 * Catatan (keputusan kontak 2026-08): Nomor telepon tidak lagi ditampilkan
 * di section Kontak — WhatsApp menjadi kanal kontak utama, sedangkan Email
 * ditampilkan sebagai link mailto di LocationContact.
 */
export default function ContactActionButtons({
  whatsapp,
  className = 'gap-3',
}: ContactActionButtonsProps) {
  const waUrl = toWaLink(whatsapp)

  if (!waUrl) return null

  // Tampilkan nomor yang diketik admin (jika input berupa nomor, bukan URL)
  const raw = (whatsapp ?? '').trim()
  const displayNumber = raw && !raw.startsWith('http') && !raw.startsWith('#') ? raw : ''

  return (
    <div className={`flex flex-col ${className}`}>
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-gold-600 text-white text-sm font-semibold shadow-[0_4px_16px_rgba(202,145,24,0.25)] transition-all duration-200 hover:bg-gold-700 hover:-translate-y-0.5"
      >
        <SocialIcon platform="whatsapp" size={16} />
        {displayNumber ? (
          <span className="flex flex-col items-center leading-tight">
            <span>Chat WhatsApp</span>
            <span className="font-sans text-[0.7rem] text-white/70 font-normal leading-none mt-0.5">
              {displayNumber}
            </span>
          </span>
        ) : (
          <span>Chat WhatsApp</span>
        )}
      </a>
    </div>
  )
}
