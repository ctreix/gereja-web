import { useState, useCallback } from 'react'
import api from '@/lib/api'
import type { ImageSpec } from '@/lib/imageSpecs'

/** Fallback bila dipakai tanpa spec (tetap ketat: hanya JPG/PNG/WebP). */
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB default
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export type CheckStatus = 'ok' | 'fail' | null

export interface ImageValidationChecks {
  format: CheckStatus
  size: CheckStatus
  resolution: CheckStatus
}

export interface ImageValidationWarnings {
  /** Gambar jauh lebih besar dari rekomendasi (non-blocking, info saja) */
  tooLarge?: string
}

export interface ImageDimensions {
  width: number
  height: number
}

export interface ImageUploadResult {
  /** Base64 data URL of the image, or empty string if no file selected */
  preview: string
  /** Validation/error message, empty if no error */
  error: string
  /** Validation warnings (non-blocking, user-friendly) */
  warnings: ImageValidationWarnings
  /** Per-check status (format/size/resolution) untuk checklist UI */
  checks: ImageValidationChecks
  /** Whether a file is currently being read (formulir HARUS menunggu ini selesai) */
  isProcessing: boolean
  /** File name (if available) */
  fileName: string
  /** File size in bytes */
  fileSize: number
  /** Raw File object for FormData upload (null if no file or validation failed) */
  file: File | null
  /** Image dimensions after loading */
  dimensions: ImageDimensions | null
  /** Process a File object */
  handleFile: (file: File | null | undefined) => void
  /** Clear the preview, error, warnings, fileName, and file */
  clear: () => void
}

/**
 * Format file size to human-readable string.
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Memuat gambar dan mengembalikan dimensi aslinya.
 */
export function loadImageDimensions(src: string): Promise<ImageDimensions> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = () => reject(new Error('Gagal memuat gambar untuk validasi dimensi.'))
    img.src = src
  })
}

/**
 * Menghitung rasio aspek dalam format "W:H" yang sudah disederhanakan.
 */
function calcAspectRatio(w: number, h: number): string {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))
  const d = gcd(w, h)
  return `${w / d}:${h / d}`
}

/**
 * Cek rasio aspek dengan toleransi yang SAMA dengan backend
 * (app/Support/ImageValidation.php) agar frontend & backend konsisten.
 *
 * - "~2:1" (longgar) : actual dalam [expected*0.75, expected*1.25]
 * - "1:1", "16:9"    : |actual − expected| ≤ 0.05
 *
 * Dipakai juga oleh FotoRatioBadge (badge peringatan rasio lama di admin).
 */
export function ratioMatches(actualW: number, actualH: number, expectedRatio?: string): boolean {
  if (!expectedRatio) return true
  if (actualH <= 0) return false
  const actualRatio = actualW / actualH

  if (expectedRatio.startsWith('~')) {
    const expected = parseFloat(expectedRatio.slice(1))
    return actualRatio >= expected * 0.75 && actualRatio <= expected * 1.25
  }

  const [ew, eh] = expectedRatio.split(':').map(Number)
  const expected = eh > 0 ? ew / eh : 0
  return Math.abs(actualRatio - expected) <= 0.05
}

/**
 * Membuat pesan error spesifikasi yang mudah dipahami admin.
 * Digunakan untuk error blocking — HANYA menyebutkan yang gagal.
 */
function buildSpecError(spec: ImageSpec | undefined, failures: { format?: string; size?: string; resolution?: string }): string {
  const lines: string[] = ['Gambar tidak memenuhi spesifikasi:']

  if (failures.format) lines.push(`• Format: ${failures.format}`)
  if (failures.size) lines.push(`• Ukuran: ${failures.size}`)
  if (failures.resolution) lines.push(`• Resolusi: ${failures.resolution}`)

  return lines.join('\n')
}

/**
 * Hook for handling image file selection with STRICT client-side validation.
 *
 * VALIDASI BLOCKING (file TIDAK akan dipakai bila gagal):
 *   - Format (MIME type sesuai spec.mimeTypes)
 *   - Ukuran (spec.maxSizeMB)
 *   - Resolusi minimal (spec.minWidth / spec.minHeight)
 *   - Rasio aspek (spec.ratio, dengan toleransi)
 *
 * Saat salah satu gagal → `file` di-set null, dan pesan error detail
 * ditampilkan. Request upload TIDAK akan dibuat.
 *
 * @param spec - Optional image specification for strict validation
 */
export function useImageUpload(spec?: ImageSpec): ImageUploadResult {
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [warnings, setWarnings] = useState<ImageValidationWarnings>({})
  const [checks, setChecks] = useState<ImageValidationChecks>({ format: null, size: null, resolution: null })
  const [isProcessing, setIsProcessing] = useState(false)
  const [fileName, setFileName] = useState('')
  const [fileSize, setFileSize] = useState(0)
  const [file, setFile] = useState<File | null>(null)
  const [dimensions, setDimensions] = useState<ImageDimensions | null>(null)

  const clear = useCallback(() => {
    setPreview('')
    setError('')
    setWarnings({})
    setChecks({ format: null, size: null, resolution: null })
    setFileName('')
    setFileSize(0)
    setFile(null)
    setDimensions(null)
    setIsProcessing(false)
  }, [])

  const handleFile = useCallback((selected: File | null | undefined) => {
    // Clear previous state
    setError('')
    setWarnings({})
    setChecks({ format: null, size: null, resolution: null })
    setPreview('')
    setFileName('')
    setFileSize(0)
    setFile(null)
    setDimensions(null)
    setIsProcessing(false)

    if (!selected) return

    const failures: { format?: string; size?: string; resolution?: string } = {}
    const nextChecks: ImageValidationChecks = { format: 'ok', size: 'ok', resolution: 'ok' }

    // ─── Validate format (BLOCKING) ────────────────────────────────
    const allowedMime = spec?.mimeTypes?.length ? spec.mimeTypes : ALLOWED_TYPES
    const formatName = selected.type?.split('/')[1]?.toUpperCase() || selected.name.split('.').pop()?.toUpperCase() || 'tidak dikenal'
    if (!allowedMime.includes(selected.type)) {
      nextChecks.format = 'fail'
      failures.format = `Format "${formatName}" tidak diizinkan. Gunakan ${spec?.formats || 'JPG, PNG, atau WebP'}.`
    }

    // ─── Validate size (BLOCKING) ──────────────────────────────────
    const maxBytes = spec ? spec.maxSizeMB * 1024 * 1024 : MAX_FILE_SIZE
    if (selected.size > maxBytes) {
      nextChecks.size = 'fail'
      failures.size = `File ${formatFileSize(selected.size)} melebihi batas maksimal ${spec ? spec.maxSizeMB : 5} MB.`
    }

    if (failures.format || failures.size) {
      setError(buildSpecError(spec, failures))
      setChecks(nextChecks)
      return // ← JANGAN lanjut: file tetap null, tidak ada request
    }

    setIsProcessing(true)
    setFileName(selected.name)
    setFileSize(selected.size)

    const reader = new FileReader()
    reader.onload = async () => {
      const dataUrl = reader.result as string
      setPreview(dataUrl)

      // Load dimensions & validate minimum resolution + ratio (BLOCKING)
      try {
        const dims = await loadImageDimensions(dataUrl)
        setDimensions(dims)

        const resolutionFailures: string[] = []

        // Min width
        if (spec?.minWidth && dims.width < spec.minWidth) {
          resolutionFailures.push(
            `Resolusi ${dims.width} × ${dims.height} px terlalu kecil. Minimal ${spec.minWidth} × ${spec.minHeight || '?'} px.`
          )
        }
        // Min height (hanya dicek bila minWidth lolos)
        if (!resolutionFailures.length && spec?.minHeight && dims.height < spec.minHeight) {
          resolutionFailures.push(
            `Resolusi ${dims.width} × ${dims.height} px terlalu kecil. Minimal ${spec.minWidth || '?'} × ${spec.minHeight} px.`
          )
        }
        // Ratio
        if (spec?.ratio && !ratioMatches(dims.width, dims.height, spec.ratio)) {
          resolutionFailures.push(
            `Rasio gambar ${calcAspectRatio(dims.width, dims.height)} tidak sesuai spesifikasi ${spec.ratio}.`
          )
        }

        if (resolutionFailures.length > 0) {
          nextChecks.resolution = 'fail'
          setChecks(nextChecks)
          setError(`Gambar tidak memenuhi spesifikasi:\n• Resolusi: ${resolutionFailures.join('\n• Resolusi: ')}`)
          setIsProcessing(false)
          return // ← file tetap null, tidak ada request
        }

        setChecks(nextChecks)
        setFile(selected)

        // Informational warning — gambar jauh lebih besar dari rekomendasi
        if (spec?.maxWidth || spec?.maxHeight) {
          const tooBig =
            (spec.maxWidth && dims.width > spec.maxWidth * 1.5) ||
            (spec.maxHeight && dims.height > spec.maxHeight * 1.5)
          if (tooBig) {
            setWarnings({
              tooLarge: `Gambar cukup besar (${dims.width} × ${dims.height} px). Disarankan maksimal ${spec.maxWidth || '?'} × ${spec.maxHeight || '?'} px untuk performa website.`,
            })
          }
        }
      } catch {
        // Dimensi tidak bisa divalidasi → tolak agar tidak ada file lolos tanpa kepastian resolusi
        if (spec?.minWidth || spec?.minHeight || spec?.ratio) {
          nextChecks.resolution = 'fail'
          setChecks(nextChecks)
          setError('Gambar tidak memenuhi spesifikasi:\n• Resolusi: gagal membaca dimensi gambar. Pastikan file adalah gambar yang valid.')
          setIsProcessing(false)
          return
        }
        setChecks(nextChecks)
        setFile(selected)
      }
      setIsProcessing(false)
    }
    reader.onerror = () => {
      setError('Gagal membaca file. Silakan coba lagi atau gunakan file gambar lain.')
      setChecks({ format: 'fail', size: null, resolution: null })
      setIsProcessing(false)
    }
    reader.readAsDataURL(selected)
  }, [spec])

  return { preview, error, warnings, checks, isProcessing, fileName, fileSize, file, dimensions, handleFile, clear }
}

/**
 * Creates FormData from an object, appending files and values.
 * For updates with files, uses _method: 'PUT' spoofing.
 */
export function createUploadFormData(
  fields: Record<string, string | number | boolean | null | undefined>,
  fileField: string | null,
  file: File | null,
  isUpdate: boolean
): FormData {
  const fd = new FormData()

  // Append all text fields
  for (const [key, value] of Object.entries(fields)) {
    if (value !== null && value !== undefined) {
      fd.append(key, String(value))
    }
  }

  // Append file if selected
  if (fileField && file) {
    fd.append(fileField, file)
  }

  // For Laravel updates with file uploads, use _method spoofing
  if (isUpdate) {
    fd.append('_method', 'PUT')
  }

  return fd
}

/**
 * Sends an upload request via axios.
 * Always POST — Laravel handles update via `_method: PUT` spoofing
 * (already appended by `createUploadFormData` when isUpdate=true).
 */
export async function sendUploadRequest(
  endpoint: string,
  fd: FormData
): Promise<{ status: number; data: unknown }> {
  const response = await api.post(endpoint, fd)
  return { status: response.status, data: response.data }
}

/**
 * Validasi SATU file gambar terhadap spec — dipakai untuk upload ganda
 * (galeri foto) agar konsisten dengan UploadField.
 *
 * Return: pesan error (string) bila gagal, atau null bila LULUS.
 */
export async function validateImageFile(file: File, spec?: ImageSpec): Promise<string | null> {
  const allowedMime = spec?.mimeTypes?.length ? spec.mimeTypes : ALLOWED_TYPES
  const maxBytes = spec ? spec.maxSizeMB * 1024 * 1024 : MAX_FILE_SIZE

  // Format
  if (!allowedMime.includes(file.type)) {
    const formatName = file.type?.split('/')[1]?.toUpperCase() || file.name.split('.').pop()?.toUpperCase() || 'tidak dikenal'
    return `Format "${formatName}" tidak diizinkan. Gunakan ${spec?.formats || 'JPG, PNG, atau WebP'}.`
  }
  // Ukuran
  if (file.size > maxBytes) {
    return `Ukuran "${file.name}" terlalu besar (${formatFileSize(file.size)}). Maksimal ${spec ? spec.maxSizeMB : 5} MB per file.`
  }
  // Resolusi & rasio
  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
    const dims = await loadImageDimensions(dataUrl)
    if (spec?.minWidth && dims.width < spec.minWidth) {
      return `Gambar "${file.name}" terlalu kecil: ${dims.width} × ${dims.height} px. Minimal lebar ${spec.minWidth} px.`
    }
    if (spec?.minHeight && dims.height < spec.minHeight) {
      return `Gambar "${file.name}" terlalu kecil: ${dims.width} × ${dims.height} px. Minimal tinggi ${spec.minHeight} px.`
    }
    if (spec?.ratio && !ratioMatches(dims.width, dims.height, spec.ratio)) {
      return `Gambar "${file.name}" rasio ${calcAspectRatio(dims.width, dims.height)} tidak sesuai spesifikasi ${spec.ratio}.`
    }
  } catch {
    if (spec?.minWidth || spec?.minHeight || spec?.ratio) {
      return `Gambar "${file.name}" gagal dibaca untuk validasi dimensi.`
    }
  }
  return null
}

/**
 * Verifies that an image URL is actually accessible via HTTP.
 * Returns true if the image loads successfully, false otherwise.
 * Uses a hidden Image element (no CORS issues for same-origin images).
 */
export function verifyImageUrl(url: string | null | undefined): Promise<boolean> {
  return new Promise((resolve) => {
    if (!url) {
      resolve(false)
      return
    }
    const img = new Image()
    const timer = setTimeout(() => {
      img.src = ''
      resolve(false)
    }, 8000)
    img.onload = () => { clearTimeout(timer); resolve(true) }
    img.onerror = () => { clearTimeout(timer); resolve(false) }
    img.src = url
  })
}
