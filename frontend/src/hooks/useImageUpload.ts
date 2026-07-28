import { useState, useCallback } from 'react'
import api from '@/lib/api'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']

export interface ImageUploadResult {
  /** Base64 data URL of the image, or empty string if no file selected */
  preview: string
  /** Validation/error message, empty if no error */
  error: string
  /** Whether a file is currently being read */
  isProcessing: boolean
  /** File name (if available) */
  fileName: string
  /** File size in bytes */
  fileSize: number
  /** Raw File object for FormData upload (null if no file or validation failed) */
  file: File | null
  /** Process a File object */
  handleFile: (file: File | null | undefined) => void
  /** Clear the preview, error, fileName, and file */
  clear: () => void
}

/**
 * Hook for handling image file selection with client-side validation.
 *
 * Validates file type (JPEG, PNG, WebP, GIF, AVIF) and file size (max 5MB).
 * Converts the file to a base64 data URL string.
 */
export function useImageUpload(): ImageUploadResult {
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [fileName, setFileName] = useState('')
  const [fileSize, setFileSize] = useState(0)
  const [file, setFile] = useState<File | null>(null)

  const clear = useCallback(() => {
    setPreview('')
    setError('')
    setFileName('')
    setFileSize(0)
    setFile(null)
    setIsProcessing(false)
  }, [])

  const handleFile = useCallback((file: File | null | undefined) => {
    // Clear previous state
    setError('')
    setPreview('')
    setFileName('')
    setFileSize(0)
    setFile(null)
    setIsProcessing(false)

    if (!file) return

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(
        `Format file "${file.type || 'tidak dikenal'}" tidak didukung. Gunakan format JPG, PNG, WebP, GIF, atau AVIF.`
      )
      return
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1)
      setError(
        `Ukuran file terlalu besar (${sizeMB} MB). Maksimal 5 MB per file.`
      )
      return
    }

    // ─── DEV DEBUG: Log file info ────────────────────────────────────
    if (import.meta.env.DEV) {
      console.group('%c📎 UPLOAD DEBUG: File Selected', 'color:#CA9118;font-weight:bold')
      console.log('File name:', file.name)
      console.log('File size:', formatFileSize(file.size), `(${file.size} bytes)`)
      console.log('MIME type:', file.type)
      console.log('Last modified:', new Date(file.lastModified).toISOString())
      console.groupEnd()
    }

    setIsProcessing(true)
    setFileName(file.name)
    setFileSize(file.size)
    setFile(file)

    const reader = new FileReader()
    reader.onload = () => {
      setPreview(reader.result as string)
      setIsProcessing(false)

      if (import.meta.env.DEV) {
        console.log('%c📎 UPLOAD DEBUG: Preview generated', 'color:#CA9118;font-weight:bold')
      }
    }
    reader.onerror = () => {
      setError('Gagal membaca file. Silakan coba lagi.')
      setIsProcessing(false)
    }
    reader.readAsDataURL(file)
  }, [])

  return { preview, error, isProcessing, fileName, fileSize, file, handleFile, clear }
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
  const method = isUpdate ? 'post' : 'post' // Always POST (Laravel handles _method)

  if (import.meta.env.DEV) {
    console.group('%c📎 UPLOAD DEBUG: Sending Request', 'color:#CA9118;font-weight:bold')
    console.log('Endpoint:', endpoint)
    console.log('Method: POST' + (isUpdate ? ' (with _method: PUT)' : ''))
    console.log('FormData entries:')
    for (const [key, value] of fd.entries()) {
      if (value instanceof File) {
        console.log(`  ${key}: File(name="${value.name}", size=${formatFileSize(value.size)}, type=${value.type})`)
      } else {
        console.log(`  ${key}: "${value}"`)
      }
    }
    console.groupEnd()
  }

  const response = await api.post(endpoint, fd)

  if (import.meta.env.DEV) {
    console.group('%c📎 UPLOAD DEBUG: Response', 'color:#CA9118;font-weight:bold')
    console.log('Status:', response.status)
    console.log('Response data:', response.data)
    console.groupEnd()
  }

  return { status: response.status, data: response.data }
}

/**
 * Formats a file size in bytes to a human-readable string.
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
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
