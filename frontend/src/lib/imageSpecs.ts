/**
 * Image Specification Guide for Admin Upload Fields
 *
 * Setiap modul memiliki spesifikasi gambar yang DIPAKSA (bukan hanya panduan).
 * Frontend memblokir upload yang tidak lolos; backend menolak dengan aturan yang sama.
 *
 * Kolom validasi:
 * - mimeTypes  → format yang diizinkan (dipaksa)
 * - maxSizeMB  → batas ukuran file (dipaksa)
 * - minWidth / minHeight → resolusi minimal (dipaksa)
 * - ratio      → rasio aspek (dipaksa, dengan toleransi: "~" = longgar, tanpa "~" = ketat)
 */

export interface ImageSpec {
  /** Nama modul (label) */
  module: string
  /** Ukuran rekomendasi yang ditampilkan (deskripsi) */
  recommended: string
  /** Format file yang didukung (ditampilkan) */
  formats: string
  /** MIME types yang BENAR-BENAR diizinkan (dipaksa validasi) */
  mimeTypes: string[]
  /** Rasio aspek (dipaksa validasi, opsional) */
  ratio?: string
  /** Ukuran maksimum dalam MB (dipaksa validasi) */
  maxSizeMB: number
  /** Lebar minimum dalam px (dipaksa validasi) */
  minWidth?: number
  /** Tinggi minimum dalam px (dipaksa validasi) */
  minHeight?: number
  /** Lebar maksimum yang disarankan dalam px */
  maxWidth?: number
  /** Tinggi maksimum yang disarankan dalam px */
  maxHeight?: number
}

export const IMAGE_SPECS = {
  berita: {
    module: 'Thumbnail Berita',
    recommended: '1200 × 800 px',
    formats: 'JPG / PNG / WebP',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    ratio: '3:2',
    maxSizeMB: 3,
    minWidth: 900,
    minHeight: 600,
  } as ImageSpec,

  komisi: {
    module: 'Foto Komisi',
    recommended: '900 × 1200 px',
    formats: 'JPG / PNG / WebP',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    ratio: '3:4',
    maxSizeMB: 3,
    minWidth: 600,
    minHeight: 800,
  } as ImageSpec,

  bidang: {
    module: 'Foto Bidang',
    recommended: '900 × 1200 px',
    formats: 'JPG / PNG / WebP',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    ratio: '3:4',
    maxSizeMB: 3,
    minWidth: 600,
    minHeight: 800,
  } as ImageSpec,

  galeriCover: {
    module: 'Cover Album',
    recommended: '1600 × 1200 px',
    formats: 'JPG / PNG / WebP',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    ratio: '4:3',
    maxSizeMB: 3,
    minWidth: 1200,
    minHeight: 900,
  } as ImageSpec,

  galeriFoto: {
    module: 'Foto Galeri',
    recommended: 'Minimal 1200 px (lebar)',
    formats: 'JPG / PNG / WebP / GIF',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    maxSizeMB: 5,
    minWidth: 1200,
  } as ImageSpec,

  pengurus: {
    module: 'Foto Staff',
    recommended: '600 × 800 px',
    formats: 'JPG / PNG / WebP',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    ratio: '3:4',
    maxSizeMB: 2,
    minWidth: 450,
    minHeight: 600,
  } as ImageSpec,

  // Event Gereja (2026-10-28): poster potret/persegi/lanskap → tanpa rasio wajib
  event: {
    module: 'Cover Event',
    recommended: '1080 × 1350 px (poster) atau 1200 × 800 px',
    formats: 'JPG / PNG / WebP',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    maxSizeMB: 3,
    minWidth: 800,
  } as ImageSpec,

} as const

export type ImageSpecKey = keyof typeof IMAGE_SPECS

/** Ambil spesifikasi gambar berdasarkan key. */
export function getSpec(key: ImageSpecKey): ImageSpec {
  return IMAGE_SPECS[key]
}
