/**
 * Image Specification Guide for Admin Upload Fields
 *
 * Setiap modul memiliki spesifikasi gambar yang ditampilkan
 * sebagai panduan upload untuk admin gereja.
 */

export interface ImageSpec {
  /** Nama modul (label) */
  module: string
  /** Ukuran rekomendasi yang ditampilkan (deskripsi) */
  recommended: string
  /** Format file yang didukung (ditampilkan) */
  formats: string
  /** Rasio aspek (ditampilkan, opsional) */
  ratio?: string
  /** Ukuran maksimum dalam MB */
  maxSizeMB: number
  /** Lebar minimum dalam px (untuk validasi) */
  minWidth?: number
  /** Tinggi minimum dalam px (untuk validasi) */
  minHeight?: number
  /** Lebar maksimum yang disarankan dalam px */
  maxWidth?: number
  /** Tinggi maksimum yang disarankan dalam px */
  maxHeight?: number
}

export const IMAGE_SPECS = {
  hero: {
    module: 'Hero Image',
    recommended: '1920 × 1080 px',
    formats: 'JPG / PNG',
    ratio: '16:9',
    maxSizeMB: 3,
    maxWidth: 1920,
    maxHeight: 1080,
    minWidth: 960,
    minHeight: 540,
  } as ImageSpec,

  logo: {
    module: 'Logo Gereja',
    recommended: '512 × 512 px',
    formats: 'JPG / PNG / WebP',
    ratio: '1:1',
    maxSizeMB: 2,
    minWidth: 200,
    minHeight: 200,
  } as ImageSpec,

  berita: {
    module: 'Thumbnail Berita',
    recommended: '1200 × 630 px',
    formats: 'JPG / PNG / WebP',
    ratio: '~2:1',
    maxSizeMB: 3,
    minWidth: 600,
    minHeight: 315,
  } as ImageSpec,

  komisi: {
    module: 'Foto Komisi',
    recommended: '800 × 800 px',
    formats: 'JPG / PNG / WebP',
    ratio: '1:1',
    maxSizeMB: 3,
    minWidth: 400,
    minHeight: 400,
  } as ImageSpec,

  bidang: {
    module: 'Foto Bidang',
    recommended: '800 × 800 px',
    formats: 'JPG / PNG / WebP',
    ratio: '1:1',
    maxSizeMB: 3,
    minWidth: 400,
    minHeight: 400,
  } as ImageSpec,

  galeriCover: {
    module: 'Cover Album',
    recommended: '1600 × 900 px',
    formats: 'JPG / PNG / WebP',
    ratio: '16:9',
    maxSizeMB: 3,
    minWidth: 800,
    minHeight: 450,
  } as ImageSpec,

  galeriFoto: {
    module: 'Foto Galeri',
    recommended: 'Minimal 1200 px (lebar)',
    formats: 'JPG / PNG / WebP / GIF',
    maxSizeMB: 5,
    minWidth: 1200,
  } as ImageSpec,

  pengurus: {
    module: 'Foto Pengurus',
    recommended: '400 × 400 px',
    formats: 'JPG / PNG / WebP',
    ratio: '1:1',
    maxSizeMB: 2,
    minWidth: 300,
    minHeight: 300,
  } as ImageSpec,

} as const

export type ImageSpecKey = keyof typeof IMAGE_SPECS

/**
 * Ambil spesifikasi gambar berdasarkan key.
 */
export function getSpec(key: ImageSpecKey): ImageSpec {
  return IMAGE_SPECS[key]
}
