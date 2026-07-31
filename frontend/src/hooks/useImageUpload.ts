import { useState, useCallback } from 'react'
import api from '@/lib/api'
import type { ImageSpec } from '@/lib/imageSpecs'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB default
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']

export interface ImageValidationWarnings {
  /** Gambar terlalu kecil dari rekomendasi minimum */
  tooSmall?: string
  /** Gambar terlalu besar dari rekomendasi maksimum */
  tooLarge?: string
  /** Rasio tidak sesuai rekomendasi */
  ratioMismatch?: string
  /** Format tidak didukung (hard error) */
  formatError?: string
  /** Ukuran file melebihi batas (hard error) */
  sizeError?: string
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
  /** Whether a file is currently being read */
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
 * Validasi dimensi gambar terhadap spesifikasi.
 * Mengembalikan array pesan warning (bukan error blocking).
 */
function validateDimensions(
  dims: ImageDimensions,
  spec?: ImageSpec
): ImageValidationWarnings {
  const warnings: ImageValidationWarnings = {}

  if (!spec) return warnings

  const { width, height } = dims

  // Cek terlalu kecil
  if (spec.minWidth && width < spec.minWidth) {
    warnings.tooSmall = `Gambar terlalu kecil: ${width} × ${height} px. Minimal ${spec.minWidth} × ${spec.minHeight || '?'} px agar terlihat baik.`
  } else if (spec.minHeight && height < spec.minHeight) {
    warnings.tooSmall = `Gambar terlalu kecil: ${width} × ${height} px. Minimal ${spec.minWidth || '?'} × ${spec.minHeight} px agar terlihat baik.`
  }

  // Cek terlalu besar (informasi)
  if (spec.maxWidth && width > spec.maxWidth * 1.5) {
    warnings.tooLarge = `Gambar cukup besar (${width} × ${height} px). Disarankan maksimal ${spec.maxWidth} × ${spec.maxHeight || '?'} px untuk performa website.`
  } else if (spec.maxHeight && height > spec.maxHeight * 1.5) {
    warnings.tooLarge = `Gambar cukup besar (${width} × ${height} px). Disarankan maksimal ${spec.maxWidth || '?'} × ${spec.maxHeight} px untuk performa website.`
  }

  // Cek rasio
  if (spec.ratio && spec.ratio !== '~2:1') {
    const actualRatio = calcAspectRatio(width, height)
    const expected = spec.ratio.replace('~', '').trim()
    if (actualRatio !== expected) {
      warnings.ratioMismatch = `Rasio gambar ${actualRatio}, tidak sesuai rekomendasi ${spec.ratio}. Gambar mungkin akan terpotong atau tidak proporsional.`
    }
  } else if (spec.ratio === '~2:1') {
    // ~2:1 — perkiraan, beri toleransi
    const actualRatio = width / height
    if (actualRatio < 1.5 || actualRatio > 2.5) {
      const displayRatio = calcAspectRatio(width, height)
      warnings.ratioMismatch = `Rasio gambar ${displayRatio} (${width}×${height}), tidak sesuai rekomendasi ~2:1. Gambar mungkin akan terpotong.`
    }
  }

  return warnings
}

/**
 * Hook for handling image file selection with client-side validation.
 *
 * Validates file type (JPEG, PNG, WebP, GIF, AVIF), file size (max 5MB),
 * image dimensions, and aspect ratio against the given spec.
 * Converts the file to a base64 data URL string.
 *
 * @param spec - Optional image specification for advanced validation
 */
export function useImageUpload(spec?: ImageSpec): ImageUploadResult {
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [warnings, setWarnings] = useState<ImageValidationWarnings>({})
  const [isProcessing, setIsProcessing] = useState(false)
  const [fileName, setFileName] = useState('')
  const [fileSize, setFileSize] = useState(0)
  const [file, setFile] = useState<File | null>(null)
  const [dimensions, setDimensions] = useState<ImageDimensions | null>(null)

  const clear = useCallback(() => {
    setPreview('')
    setError('')
    setWarnings({})
    setFileName('')
    setFileSize(0)
    setFile(null)
    setDimensions(null)
    setIsProcessing(false)
  }, [])

  const handleFile = useCallback((file: File | null | undefined) => {
    // Clear previous state
    setError('')
    setWarnings({})
    setPreview('')
    setFileName('')
    setFileSize(0)
    setFile(null)
    setDimensions(null)
    setIsProcessing(false)

    if (!file) return

    // ─── Validate format ─────────────────────────────────────────────
    if (!ALLOWED_TYPES.includes(file.type)) {
      const formatName = file.type?.split('/')[1]?.toUpperCase() || 'tidak dikenal'
      setError(
        `Format file "${formatName}" tidak didukung.\n\n` +
        `Gunakan format: JPG, PNG, WebP, GIF, atau AVIF.\n\n` +
        `Format yang anda pilih: ${formatName}`
      )
      setWarnings({
        formatError: `Format "${formatName}" tidak didukung. Pilih file dengan format JPG, PNG, WebP, GIF, atau AVIF.`,
      })
      return
    }

    // ─── Max size limit (5MB default, or spec max) ──────────────────
    const maxBytes = spec ? spec.maxSizeMB * 1024 * 1024 : MAX_FILE_SIZE
    if (file.size > maxBytes) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1)
      const maxMB = (maxBytes / (1024 * 1024)).toFixed(0)
      setError(
        `Ukuran file terlalu besar: ${sizeMB} MB.\n\n` +
        `Maksimal ukuran file: ${maxMB} MB per file.\n\n` +
        `Perkecil ukuran gambar atau gunakan kompresi (contoh: TinyPNG, Squoosh).`
      )
      setWarnings({
        sizeError: `Ukuran file ${sizeMB} MB melebihi batas ${maxMB} MB. Gunakan gambar yang lebih kecil atau kompres terlebih dahulu.`,
      })
      return
    }

    setIsProcessing(true)
    setFileName(file.name)
    setFileSize(file.size)
    setFile(file)

    const reader = new FileReader()
    reader.onload = async () => {
      const dataUrl = reader.result as string
      setPreview(dataUrl)
      setIsProcessing(false)

      // Load dimensions & validate against spec
      try {
        const dims = await loadImageDimensions(dataUrl)
        setDimensions(dims)

        if (spec) {
          const ws = validateDimensions(dims, spec)
          setWarnings(ws)
        }
      } catch {
        // Dimensi tidak bisa divalidasi — bukan error fatal
      }
    }
    reader.onerror = () => {
      setError('Gagal membaca file. Silakan coba lagi atau gunakan file gambar lain.')
      setIsProcessing(false)
    }
    reader.readAsDataURL(file)
  }, [spec])

  return { preview, error, warnings, isProcessing, fileName, fileSize, file, dimensions, handleFile, clear }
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
 * Uses POST for both create and update (with _method spoofing for updates).
 */
export async function sendUploadRequest(
  endpoint: string,
  fd: FormData,
  isUpdate: boolean
): Promise<{ status: number; data: unknown }> {
  const method = 'post' // Always POST (Laravel handles _method)

  const response = await api.post(endpoint, fd)

  return { status: response.status, data: response.data }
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
