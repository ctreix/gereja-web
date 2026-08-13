import { useEffect, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { loadImageDimensions, ratioMatches } from '@/hooks/useImageUpload'
import { getImageUrl } from '@/lib/utils'

interface FotoRatioBadgeProps {
  /** URL foto (dari item admin) — bisa null bila belum ada foto */
  foto?: string | null
  /** Rasio yang diharapkan sesuai spesifikasi gambar, mis. '3:4' */
  expectedRatio: string
  /** Label modul untuk pesan, mis. 'Foto Komisi' */
  label: string
}

/**
 * Badge peringatan di kartu admin ketika foto yang masih terpakai ber-rasio
 * LAMA (di-upload sebelum spesifikasi diperbarui) — di web publik foto
 * semacam ini tetap terpotong di kotak tampilan baru.
 *
 * Cara kerja: foto dimuat diam-diam untuk membaca dimensi natural, lalu
 * dibandingkan dengan rasio spec (toleransi ±0.05, SAMA dengan validasi
 * upload di useImageUpload / backend). Jika meleset → tampil badge amber.
 *
 * Tidak melakukan request upload apa pun — hanya membaca gambar existing.
 */
export default function FotoRatioBadge({ foto, expectedRatio, label }: FotoRatioBadgeProps) {
  const [mismatch, setMismatch] = useState(false)

  useEffect(() => {
    let cancelled = false
    // Reset dulu agar badge lama tidak sempat tampil saat foto diganti
    setMismatch(false)
    const url = getImageUrl(foto)
    if (!url) return
    loadImageDimensions(url)
      .then(dims => {
        if (cancelled) return
        // Toleransi identik dengan validasi upload (ratioMatches) — jika foto
        // dianggap lolos spec berarti bukan foto lama → tidak perlu peringatan.
        setMismatch(!ratioMatches(dims.width, dims.height, expectedRatio))
      })
      .catch(() => {
        // Gagal baca dimensi → jangan tampilkan peringatan
        if (!cancelled) setMismatch(false)
      })
    return () => { cancelled = true }
  }, [foto, expectedRatio])

  if (!mismatch) return null

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200"
      title={`${label} ber-rasio lama — di-upload sebelum spesifikasi diperbarui. Upload ulang dengan rasio ${expectedRatio} agar tidak terpotong di website.`}
    >
      <AlertTriangle size={11} className="shrink-0" />
      {label} rasio lama — upload ulang ({expectedRatio})
    </span>
  )
}
