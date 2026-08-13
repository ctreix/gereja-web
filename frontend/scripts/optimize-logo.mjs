/**
 * optimize-logo.mjs
 * ─────────────────────────────────────────────────────────────
 * Optimasi otomatis logo website + favicon tab browser.
 *
 * SUMBER & HASIL:
 *   public/assets/logo.png   ← sumber SATU-SATUNYA. Diganti manual oleh
 *                              admin dengan logo baru (nama tetap logo.png).
 *   public/favicon.png       ← DIBUAT OTOMATIS dari logo.png (192×192)
 *                              untuk ikon tab browser. Tidak perlu
 *                              menyiapkan file terpisah.
 *
 * Alur kerja (sisi developer, SEBELUM upload):
 *   1. Timpa frontend/public/assets/logo.png dengan logo baru
 *      (bisa dari file icon.png — cukup rename jadi logo.png).
 *   2. `npm run build` (atau `npm run optimize:logo`) menjalankan script ini.
 *   3. Logo diproses OTOMATIS:
 *      - pinggiran transparan dihitung via bounding box alpha lalu dipotong
 *        (logo tampil LEBIH BESAR — tidak tenggelam di padding transparan),
 *      - konten di-repusatkan ke kanvas persegi (tampil pas di tengah),
 *      - dikompresi IN PLACE, lalu favicon.png (192×192) dibuat darinya.
 *
 * Setelah deploy, admin tetap bisa mengganti logo KAPAN SAJA di server
 * dengan menimpa /assets/logo.png (File Manager) — tanpa rebuild.
 */
import { existsSync, renameSync, rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC_DIR = path.resolve(__dirname, '../public')
const ASSETS_DIR = path.join(PUBLIC_DIR, 'assets')
const SOURCE = path.join(ASSETS_DIR, 'logo.png')
const FAVICON_OUT = path.join(PUBLIC_DIR, 'favicon.png')

// Ukuran sisi terpanjang logo di website — 512px sudah sangat tajam untuk
// semua ukuran tampilan (navbar 44px s/d hero 64px) dengan headroom besar.
const MAX_LOGO = 512
// Ukuran ikon tab browser (PNG) — 192px standar, didukung semua browser.
const FAVICON_SIZE = 192
// Ambang alpha (0–255): piksel di atas nilai ini dianggap "konten logo".
const ALPHA_THRESHOLD = 10

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

async function main() {
  if (!existsSync(SOURCE)) {
    console.warn('[optimize-logo] Sumber tidak ditemukan, dilewati:', SOURCE)
    process.exit(0)
  }

  const sourceMeta = await sharp(SOURCE).metadata()
  const sourceBytes = (await sharp(SOURCE).toBuffer()).length

  console.log('[optimize-logo] Sumber:', path.basename(SOURCE), `${sourceMeta.width}×${sourceMeta.height}`, formatBytes(sourceBytes))

  // ── 1) Hitung bounding box konten logo (piksel dengan alpha > ambang).
  //    (sharp.trim() tidak andal untuk PNG semi-transparan — dihitung manual.) ──
  const { data: raw, info: rawInfo } = await sharp(SOURCE)
    .rotate() // hormati orientasi EXIF — bbox dihitung pada ruang ter-rotate
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const rw = rawInfo.width
  const rh = rawInfo.height
  let minX = rw, minY = rh, maxX = -1, maxY = -1
  for (let y = 0; y < rh; y++) {
    for (let x = 0; x < rw; x++) {
      if (raw[(y * rw + x) * 4 + 3] > ALPHA_THRESHOLD) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }

  if (maxX < 0) {
    console.warn('[optimize-logo] Logo tampak kosong (transparan penuh), dilewati.')
    process.exit(0)
  }

  const contentW = maxX - minX + 1
  const contentH = maxY - minY + 1
  const maxDim = Math.min(MAX_LOGO, Math.max(contentW, contentH))

  // ── 2) Potong ke bbox konten, re-pusatkan ke kanvas persegi (tanpa
  //    memperbesar), lalu kompresi PNG. Hasil ditulis in place. ──
  const logoBuf = await sharp(SOURCE)
    .rotate()
    .extract({ left: minX, top: minY, width: contentW, height: contentH })
    .resize({
      width: maxDim,
      height: maxDim,
      fit: 'contain',
      withoutEnlargement: true,
      background: { r: 0, g: 0, b: 0, alpha: 0 }, // transparan
    })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer()

  // Menulis via file temp lalu rename (sharp/libvips di Windows tidak bisa
  // menimpa path sumber yang sama).
  const tmpPath = `${SOURCE}.tmp`
  try {
    await sharp(logoBuf).toFile(tmpPath)
    renameSync(tmpPath, SOURCE)
  } catch (err) {
    // Bersihkan file temp bila gagal — jangan sampai ikut ter-deploy.
    try { rmSync(tmpPath, { force: true }) } catch { /* abaikan */ }
    throw err
  }

  console.log(`[optimize-logo] Logo dipotong padding transparan (konten ${contentW}×${contentH} dari ${rw}×${rh}) & di-repusatkan → kanvas ${maxDim}×${maxDim}, ${formatBytes(logoBuf.length)}`)

  // ── 3) Favicon tab browser: 192×192 (crop persegi dari tengah). ──
  await sharp(SOURCE)
    .rotate()
    .resize({ width: FAVICON_SIZE, height: FAVICON_SIZE, fit: 'cover' })
    .png({ compressionLevel: 9 })
    .toFile(FAVICON_OUT)

  console.log(`[optimize-logo] Favicon dibuat: ${FAVICON_OUT}  (${FAVICON_SIZE}×${FAVICON_SIZE})`)
  console.log('[optimize-logo] Selesai')
}

main().catch((err) => {
  console.error('[optimize-logo] Gagal:', err.message)
  process.exit(1)
})
