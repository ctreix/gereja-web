/**
 * optimize-hero.mjs
 * ─────────────────────────────────────────────────────────────
 * Optimasi otomatis foto hero (public/assets/hero.png).
 *
 * Sumber & hasil: public/assets/hero.png  ← diganti manual oleh admin
 *
 * Alur kerja (sisi developer, SEBELUM upload):
 *   1. Timpa frontend/public/assets/hero.png dengan foto baru.
 *   2. `npm run build` (atau `npm run optimize:hero`) menjalankan script ini.
 *   3. Foto di-resize (max 1920px) & dikompresi IN PLACE — file yang
 *      ter-deploy ke server sudah ringan.
 *
 * Setelah deploy, admin bisa mengganti foto hero KAPAN SAJA dengan
 * menimpa /assets/hero.png di server (File Manager) — tanpa rebuild,
 * tanpa menyentuh source code. Tidak ada varian AVIF/WebP lagi:
 * Hero.tsx memakai satu file hero.png.
 */
import { existsSync, renameSync, rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ASSETS_DIR = path.resolve(__dirname, '../public/assets')
const SOURCE = path.join(ASSETS_DIR, 'hero.png')

// Ukuran maksimal lebar — 2560px > 1920px tidak perlu untuk latar fullscreen.
const MAX_WIDTH = 1920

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

  // Proses ke buffer dulu (sumber dibaca penuh), lalu tulis ke file temp
  // dan rename menimpa sumber. (sharp/libvips di Windows tidak bisa
  // menulis langsung ke path sumber yang sama.)
  const outBuf = await sharp(SOURCE)
    .rotate() // hormati orientasi EXIF
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer()

  const outBytes = outBuf.length

  // Keamanan: JANGAN menimpa sumber dengan hasil yang lebih besar
  // (re-encode PNG kadang membengkak). Simpan yang lebih kecil.
  if (outBytes >= sourceBytes) {
    console.log('[optimize-hero] Hasil tidak lebih kecil, file asli dipertahankan:', formatBytes(sourceBytes))
    console.log('[optimize-hero] Selesai')
    return
  }

  const tmpPath = `${SOURCE}.tmp`
  try {
    await sharp(outBuf).toFile(tmpPath)
    renameSync(tmpPath, SOURCE)
  } catch (err) {
    // Bersihkan file temp bila gagal — jangan sampai ikut ter-deploy.
    try { rmSync(tmpPath, { force: true }) } catch { /* abaikan */ }
    throw err
  }

  const diff = `-${Math.round((1 - outBytes / sourceBytes) * 100)}%`

  console.log('[optimize-hero] Dihasilkan (in place):')
  console.log(`  ${path.basename(SOURCE)} → ${formatBytes(outBytes)}  (${diff})`)
  console.log('[optimize-hero] Selesai')
}

main().catch((err) => {
  console.error('[optimize-hero] Gagal:', err.message)
  process.exit(1)
})
