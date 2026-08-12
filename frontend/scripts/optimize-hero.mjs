/**
 * optimize-hero.mjs
 * ─────────────────────────────────────────────────────────────
 * Optimasi otomatis foto hero (public/assets/hero.png).
 *
 * Sumber:  public/assets/hero.png  ← ganti manual oleh admin
 * Hasil:   public/assets/hero.avif + hero.webp (di-resize & dikompresi)
 *
 * Alur kerja:
 *   1. Admin mengganti public/assets/hero.png dengan foto baru.
 *   2. `npm run build` (atau `npm run optimize:hero`) menjalankan script ini.
 *   3. Foto baru otomatis di-resize ke maxWidth dan dikompresi ke AVIF/WebP.
 *
 * Hero.tsx memakai <picture> dengan urutan AVIF → WebP → PNG (fallback),
 * sehingga browser modern memuat varian terkecil. Jika script ini gagal
 * (misal source hilang), fallback PNG tetap berfungsi.
 */
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ASSETS_DIR = path.resolve(__dirname, '../public/assets')
const SOURCE = path.join(ASSETS_DIR, 'hero.png')

// Ukuran maksimal lebar — 2560px > 1920px tidak perlu untuk latar fullscreen.
const MAX_WIDTH = 1920
// Kualitas kompresi (0–100). Lebih rendah = lebih kecil, AVIF sangat efisien.
const AVIF_QUALITY = 62
const WEBP_QUALITY = 78

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

async function main() {
  if (!existsSync(SOURCE)) {
    console.warn('[optimize-hero] Sumber tidak ditemukan, dilewati:', SOURCE)
    process.exit(0)
  }

  const sourceMeta = await sharp(SOURCE).metadata()
  const sourceBytes = (await sharp(SOURCE).toBuffer()).length

  console.log('[optimize-hero] Sumber:', path.basename(SOURCE), `${sourceMeta.width}×${sourceMeta.height}`, formatBytes(sourceBytes))

  const pipeline = sharp(SOURCE)
    .rotate() // hormati orientasi EXIF
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })

  const avifBuf = await pipeline.clone().avif({ quality: AVIF_QUALITY }).toBuffer()
  const webpBuf = await pipeline.clone().webp({ quality: WEBP_QUALITY }).toBuffer()

  const avifPath = path.join(ASSETS_DIR, 'hero.avif')
  const webpPath = path.join(ASSETS_DIR, 'hero.webp')

  await Promise.all([
    sharp(avifBuf).toFile(avifPath),
    sharp(webpBuf).toFile(webpPath),
  ])

  const avifBytes = (await sharp(avifBuf).toBuffer()).length
  const webpBytes = (await sharp(webpBuf).toBuffer()).length

  console.log('[optimize-hero] Dihasilkan:')
  console.log(`  ${path.basename(avifPath)} → ${formatBytes(avifBytes)}  (-${Math.round((1 - avifBytes / sourceBytes) * 100)}%)`)
  console.log(`  ${path.basename(webpPath)} → ${formatBytes(webpBytes)}  (-${Math.round((1 - webpBytes / sourceBytes) * 100)}%)`)
  console.log('[optimize-hero] Selesai ✓')
}

main().catch((err) => {
  console.error('[optimize-hero] Gagal:', err.message)
  process.exit(1)
})
