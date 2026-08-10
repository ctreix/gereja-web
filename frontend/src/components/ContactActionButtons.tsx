import { Mail, MessageSquare, Phone } from 'lucide-react'

interface ContactActionButtonsProps {
  /** Nomor telepon — dibuat klikable `tel:` */
  telepon?: string | null
  /** Alamat email — dibuat klikable `mailto:` */
  email?: string | null
  /** URL WhatsApp — nilai kosong / `'#'` dianggap tidak tersedia */
  whatsapp?: string | null
  /** Kelas tambahan untuk wrapper luar — menggantikan jarak default `gap-3` */
  className?: string
}

/**
 * Tombol CTA kontak reusable: Telepon & Email (grid 2 kolom) + WhatsApp
 * (full-width gold). Dipakai section Kontak landing; siap dipakai halaman
 * lain — cukup kirim `telepon` / `email` / `whatsapp` dari sumber data apa
 * pun. Mengembalikan `null` jika tidak ada satu pun kanal yang tersedia.
 */
export default function ContactActionButtons({
  telepon,
  email,
  whatsapp,
  className = 'gap-3',
}: ContactActionButtonsProps) {
  const wa = whatsapp && whatsapp !== '#' ? whatsapp : ''

  if (!telepon && !email && !wa) return null

  return (
    <div className={`flex flex-col ${className}`}>
      {(telepon || email) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {telepon && (
            <a
              href={`tel:${telepon}`}
              title={telepon}
              className="flex flex-col items-center justify-center gap-1.5 px-4 py-3.5 rounded-2xl bg-ink-950 text-white transition-all duration-200 hover:bg-gold-700 hover:-translate-y-0.5"
            >
              <span className="inline-flex items-center gap-2 text-sm font-semibold">
                <Phone size={16} /> Telepon
              </span>
              <span className="font-sans text-[0.72rem] text-white/70 leading-none truncate max-w-full">
                {telepon}
              </span>
            </a>
          )}
          {email && (
            <a
              href={`mailto:${email}`}
              title={email}
              className="flex flex-col items-center justify-center gap-1.5 px-4 py-3.5 rounded-2xl bg-white border border-ivory-200 text-ink-700 transition-all duration-200 hover:border-gold-300 hover:-translate-y-0.5"
            >
              <span className="inline-flex items-center gap-2 text-sm font-semibold">
                <Mail size={16} /> Email
              </span>
              <span className="font-sans text-[0.72rem] text-ink-400 leading-none truncate max-w-full">
                {email}
              </span>
            </a>
          )}
        </div>
      )}

      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-gold-600 text-white text-sm font-semibold shadow-[0_4px_16px_rgba(202,145,24,0.25)] transition-all duration-200 hover:bg-gold-700 hover:-translate-y-0.5"
        >
          <MessageSquare size={16} /> Chat WhatsApp
        </a>
      )}
    </div>
  )
}
