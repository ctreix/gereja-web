import type { SocialPlatform } from '@/components/SocialIcon'
import { normalizeSocialUrl } from '@/lib/utils'
import type { InformasiGereja } from '@/types'

/**
 * Media sosial gereja — SATU sumber untuk section Kontak, footer, & admin.
 * Urutan tampil sesuai permintaan gereja (revisi 2026-10-28).
 * WhatsApp tidak termasuk (tampil sebagai tombol "Chat WhatsApp").
 */
export const SOSMED = [
  { key: 'instagram', tampil: 'tampil_instagram', platform: 'instagram', label: 'Instagram', contoh: 'https://www.instagram.com/...' },
  { key: 'tiktok', tampil: 'tampil_tiktok', platform: 'tiktok', label: 'TikTok', contoh: 'https://www.tiktok.com/@...' },
  { key: 'youtube', tampil: 'tampil_youtube', platform: 'youtube', label: 'YouTube', contoh: 'https://www.youtube.com/@...' },
  { key: 'facebook', tampil: 'tampil_facebook', platform: 'facebook', label: 'Facebook', contoh: 'https://www.facebook.com/...' },
] as const satisfies ReadonlyArray<{
  key: keyof InformasiGereja
  tampil: keyof InformasiGereja
  platform: SocialPlatform
  label: string
  contoh: string
}>

/**
 * Media sosial yang ditampilkan di website: link terisi DAN saklar tampil
 * tidak dimatikan (undefined = data lama sebelum ada saklar → tampil).
 */
export function sosmedTampil(info: Partial<InformasiGereja> | null | undefined) {
  return SOSMED
    .filter(s => info?.[s.tampil] !== false)
    .map(s => ({ platform: s.platform, label: s.label, href: normalizeSocialUrl(info?.[s.key] as string | null | undefined) }))
    .filter(s => s.href)
}
