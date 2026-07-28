import { type ChangeEvent, type RefObject } from 'react'
import { useImageUpload, formatFileSize, type ImageUploadResult } from '@/hooks/useImageUpload'

interface UploadFieldProps {
  /** Label for the upload field (e.g. "Thumbnail", "Cover Image") */
  label: string
  /** The image upload hook result */
  upload: ImageUploadResult
  /** Ref for the file input (optional) */
  inputRef?: RefObject<HTMLInputElement | null>
  /** Optional: existing image URL from server (for edit mode) */
  existingUrl?: string | null
  /** Optional: custom accept attribute */
  accept?: string
  /** Optional: allow multiple files */
  multiple?: boolean
  /** Optional: extra hint text */
  hint?: string
  /** Whether this field is required */
  required?: boolean
  /** Whether the form is currently saving */
  saving?: boolean
}

/**
 * Reusable upload field component with:
 * - File selection with validation
 * - Local preview (immediately after selecting)
 * - Server preview (existing image from edit)
 * - Debug panel (dev only)
 * - Error display
 */
export default function UploadField({
  label,
  upload,
  inputRef,
  existingUrl,
  accept = 'image/*',
  multiple = false,
  hint,
  required = false,
  saving = false,
}: UploadFieldProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (multiple) {
      // Multiple files handled by parent
      return
    }
    upload.handleFile(e.target.files?.[0])
  }

  const showLocalPreview = upload.preview && !upload.isProcessing
  const showServerPreview = existingUrl && !upload.file && !upload.preview

  return (
    <div>
      <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>

      <input
        ref={inputRef as RefObject<HTMLInputElement>}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        disabled={saving}
        className="w-full text-sm text-ink-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-gold-600 file:text-white hover:file:bg-gold-500 file:cursor-pointer cursor-pointer file:transition disabled:opacity-50"
      />

      {hint && (
        <p className="text-xs text-ink-400 mt-1">{hint}</p>
      )}

      {/* Validation error */}
      {upload.error && (
        <p className="mt-2 text-red-600 text-xs flex items-center gap-1">
          ⚠️ {upload.error}
        </p>
      )}

      {/* Processing spinner */}
      {upload.isProcessing && (
        <p className="mt-2 text-gold-600 text-xs flex items-center gap-1">
          <span className="w-3 h-3 border-2 border-gold-600 border-t-transparent rounded-full animate-spin" />
          Memproses gambar...
        </p>
      )}

      {/* Preview area */}
      {(showLocalPreview || showServerPreview) && (
        <div className="mt-3 relative inline-block">
          <img
            src={showLocalPreview ? upload.preview : (existingUrl || '')}
            alt="Preview"
            className="h-32 w-48 object-cover rounded-xl border border-ivory-200"
          />
          {showLocalPreview && (
            <button
              type="button"
              onClick={upload.clear}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500/80 hover:bg-red-500 text-white text-xs flex items-center justify-center transition"
              title="Hapus file"
            >
              ✕
            </button>
          )}
        </div>
      )}

      {/* File info */}
      {upload.file && (
        <p className="mt-1.5 text-xs text-ink-400">
          {upload.fileName} ({formatFileSize(upload.fileSize)})
        </p>
      )}

      {/* ─── DEV DEBUG PANEL ─────────────────────────────────────────── */}
      {import.meta.env.DEV && (
        <details className="mt-2 group">
          <summary className="text-[10px] text-ink-300 cursor-pointer hover:text-ink-500 transition-colors select-none">
            ⚙ Upload Debug
          </summary>
          <div className="mt-1 p-2 rounded-lg bg-ink-950/5 border border-ivory-200 font-mono text-[10px] text-ink-500 space-y-0.5">
            <div>File: <span className="text-ink-700">{upload.fileName || '(none)'}</span></div>
            <div>Size: <span className="text-ink-700">{upload.file ? formatFileSize(upload.fileSize) : '-'}</span></div>
            <div>Type: <span className="text-ink-700">{upload.file?.type || '-'}</span></div>
            <div>Preview: <span className="text-ink-700">{upload.preview ? `${upload.preview.slice(0, 40)}...` : '(none)'}</span></div>
            <div>Saved on server: <span className={existingUrl ? 'text-green-600 font-semibold' : 'text-red-500 font-semibold'}>{existingUrl ? '✅ Yes' : '❌ No'}</span></div>
            {existingUrl && <div>Server URL: <span className="text-ink-700 break-all">{existingUrl}</span></div>}
            <div>Mode: <span className="text-ink-700">{existingUrl ? 'Edit (existing image)' : (upload.file ? 'Create (new file selected)' : 'Empty')}</span></div>
          </div>
        </details>
      )}
    </div>
  )
}
