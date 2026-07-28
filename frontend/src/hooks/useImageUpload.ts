import { useState, useCallback } from 'react'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']

interface ImageUploadResult {
  /** Base64 data URL of the image, or empty string if no file selected */
  preview: string
  /** Validation/error message, empty if no error */
  error: string
  /** Whether a file is currently being read */
  isProcessing: boolean
  /** File name (if available) */
  fileName: string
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
  const [file, setFile] = useState<File | null>(null)

  const clear = useCallback(() => {
    setPreview('')
    setError('')
    setFileName('')
    setFile(null)
    setIsProcessing(false)
  }, [])

  const handleFile = useCallback((file: File | null | undefined) => {
    // Clear previous state
    setError('')
    setPreview('')
    setFileName('')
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

    setIsProcessing(true)
    setFileName(file.name)
    setFile(file)

    const reader = new FileReader()
    reader.onload = () => {
      setPreview(reader.result as string)
      setIsProcessing(false)
    }
    reader.onerror = () => {
      setError('Gagal membaca file. Silakan coba lagi.')
      setIsProcessing(false)
    }
    reader.readAsDataURL(file)
  }, [])

  return { preview, error, isProcessing, fileName, file, handleFile, clear }
}

/**
 * Formats a file size in bytes to a human-readable string.
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
