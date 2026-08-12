import { type ChangeEvent, type RefObject, type ReactNode } from 'react'
import { AlertTriangle, Ruler, Settings } from 'lucide-react'
import { formatFileSize, type ImageUploadResult } from '@/hooks/useImageUpload'
import { getImageUrl } from '@/lib/utils'
import type { ImageSpec } from '@/lib/imageSpecs'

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
  /** Image specification guide (shows recommended size, format, ratio, max size) */
  spec?: ImageSpec
  /** Whether this field is required */
  required?: boolean
  /** Whether the form is currently saving */
  saving?: boolean
}

/**
 * Reusable upload field component with:
 * - File selection with validation
 * - Image spec guide (recommended size, format, ratio, max file size)
 * - Local preview (immediately after selecting)
 * - Server preview (existing image from edit)
 * - Smart dimension warnings (too small, too large, ratio mismatch)
 * - Format and size validation with user-friendly messages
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
  spec,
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

  const warnings = upload.warnings
  const hasWarnings = warnings.tooLarge
  const showChecks = upload.file || upload.error || upload.checks.format || upload.checks.size || upload.checks.resolution

  return (
    <div>
      <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>

      {/* ─── Spec Guide Card ─────────────────────────────────────────────── */}
      {spec && (
        <div className="mb-3 p-3 rounded-xl bg-gold-50/70 border border-gold-200/60">
          <p className="font-sans text-[10px] font-bold uppercase tracking-[0.12em] text-gold-700 mb-2">
            Panduan Gambar — {spec.module}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <SpecItem label="Ukuran" value={spec.recommended} />
            {spec.ratio && <SpecItem label="Rasio" value={spec.ratio} />}
            <SpecItem label="Format" value={spec.formats} />
            <SpecItem label="Maks" value={`${spec.maxSizeMB} MB`} />
          </div>
        </div>
      )}

      {/* ─── File Input ──────────────────────────────────────────────────── */}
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

      {/* ─── Validation Error (blocking) ─────────────────────────────────── */}
      {upload.error && (
        <div className="mt-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs leading-relaxed whitespace-pre-line">
          <p className="font-bold flex items-center gap-1.5 mb-0.5">
            <AlertTriangle size={14} className="shrink-0" /> File tidak dapat digunakan
          </p>
          <p>{upload.error}</p>
        </div>
      )}

      {/* ─── Processing Spinner ─────────────────────────────────────────── */}
      {upload.isProcessing && (
        <p className="mt-2 text-gold-600 text-xs flex items-center gap-1">
          <span className="w-3 h-3 border-2 border-gold-600 border-t-transparent rounded-full animate-spin" />
          Memproses gambar...
        </p>
      )}

      {/* ─── Validation Status Checklist (immediate feedback) ──────────── */}
      {showChecks && (
        <div className="mt-2 rounded-xl border p-2.5 space-y-1.5 bg-ivory-50 border-ivory-200">
          <CheckRow label="Format" status={upload.checks.format} okText={`${upload.file?.type?.split('/')[1]?.toUpperCase() || '—'} valid`} failText="Format tidak diizinkan" />
          <CheckRow label="Ukuran" status={upload.checks.size} okText={upload.file ? `Maksimal ${spec ? spec.maxSizeMB : 5} MB` : '—'} failText="Melebihi batas ukuran" />
          <CheckRow label="Resolusi" status={upload.checks.resolution} okText={upload.dimensions ? `${upload.dimensions.width} × ${upload.dimensions.height} px` : '—'} failText="Resolusi/rasio tidak sesuai" />
        </div>
      )}

      {/* ─── Smart Warnings (non-blocking) ───────────────────────────────── */}
      {hasWarnings && !upload.error && (
        <div className="mt-2 space-y-1.5">
          {warnings.tooLarge && (
            <WarningBadge
              icon={<Ruler size={14} />}
              title="Ukuran berlebih"
              message={warnings.tooLarge}
            />
          )}
        </div>
      )}

      {/* ─── Preview Area ───────────────────────────────────────────────── */}
      {(showLocalPreview || showServerPreview) && (
        <div className="mt-3 relative">
          {/* Image preview */}
          <div className="relative inline-block rounded-xl overflow-hidden border border-ivory-200 shadow-[0_2px_12px_rgba(18,18,17,0.06)]">
            <img
              src={showLocalPreview ? upload.preview : (getImageUrl(existingUrl) || '')}
              alt="Preview"
              className="max-h-48 w-auto object-contain bg-ivory-50"
              style={{ minHeight: '80px', minWidth: '120px' }}
            />
            {showLocalPreview && (
              <button
                type="button"
                onClick={upload.clear}
                className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500/80 hover:bg-red-500 text-white text-xs flex items-center justify-center transition shadow-md"
                title="Hapus file"
              >
                ✕
              </button>
            )}
          </div>

          {/* Image info */}
          <div className="mt-1.5 text-[11px] text-ink-400 font-sans space-y-0.5">
            {upload.fileName && (
              <p className="font-medium text-ink-500">{upload.fileName}</p>
            )}
            {upload.dimensions && (
              <p>
                {upload.dimensions.width} × {upload.dimensions.height} px
                {upload.file && <> · {formatFileSize(upload.fileSize)}</>}
              </p>
            )}
            {!upload.dimensions && upload.file && (
              <p>{formatFileSize(upload.fileSize)}</p>
            )}
          </div>
        </div>
      )}

      {/* ─── DEV DEBUG PANEL ─────────────────────────────────────────── */}
      {import.meta.env.DEV && (
        <details className="mt-2 group">
          <summary className="text-[10px] text-ink-300 cursor-pointer hover:text-ink-500 transition-colors select-none flex items-center gap-1">
            <Settings size={10} /> Upload Debug
          </summary>
          <div className="mt-1 p-2 rounded-lg bg-ink-950/5 border border-ivory-200 font-mono text-[10px] text-ink-500 space-y-0.5">
            <div>File: <span className="text-ink-700">{upload.fileName || '(none)'}</span></div>
            <div>Size: <span className="text-ink-700">{upload.file ? formatFileSize(upload.fileSize) : '-'}</span></div>
            <div>Type: <span className="text-ink-700">{upload.file?.type || '-'}</span></div>
            <div>Dimensions: <span className="text-ink-700">{upload.dimensions ? `${upload.dimensions.width}×${upload.dimensions.height}` : '(not loaded)'}</span></div>
            <div>Preview: <span className="text-ink-700">{upload.preview ? `${upload.preview.slice(0, 40)}...` : '(none)'}</span></div>
            <div>Saved on server: <span className={existingUrl ? 'text-green-600 font-semibold' : 'text-red-500 font-semibold'}>{existingUrl ? 'Yes' : 'No'}</span></div>
            {existingUrl && <div>Server URL: <span className="text-ink-700 break-all">{existingUrl}</span></div>}
            <div>Mode: <span className="text-ink-700">{existingUrl ? 'Edit (existing image)' : (upload.file ? 'Create (new file selected)' : 'Empty')}</span></div>
            {spec && <div>Spec: <span className="text-ink-700">{spec.module}</span></div>}
          </div>
        </details>
      )}
    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Single spec item in the guide card */
function SpecItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white/70 rounded-lg px-2.5 py-1.5 border border-gold-200/40">
      <p className="font-sans text-[9px] font-bold uppercase tracking-[0.1em] text-gold-600">{label}</p>
      <p className="font-sans text-xs font-semibold text-ink-800 mt-0.5">{value}</p>
    </div>
  )
}

/** Baris checklist status validasi (✓ / ✗ / pending) */
function CheckRow({ label, status, okText, failText }: { label: string; status: 'ok' | 'fail' | null; okText: string; failText: string }) {
  if (!status) {
    return (
      <div className="flex items-center gap-2">
        <span className="w-4 text-center text-ink-300">·</span>
        <span className="font-sans text-xs text-ink-400">{label} — menunggu file</span>
      </div>
    )
  }
  const ok = status === 'ok'
  return (
    <div className="flex items-center gap-2">
      <span className={`w-4 text-center font-bold ${ok ? 'text-green-600' : 'text-red-500'}`}>{ok ? '✓' : '✗'}</span>
      <span className={`font-sans text-xs font-medium ${ok ? 'text-green-700' : 'text-red-600'}`}>
        {label} {ok ? okText : failText}
      </span>
    </div>
  )
}

/** Non-blocking warning badge */
function WarningBadge({
  icon,
  title,
  message,
}: {
  icon: ReactNode
  title: string
  message: string
}) {
  return (
    <div className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200/80">
      <span className="text-sm shrink-0 mt-0.5 text-amber-700">{icon}</span>
      <div>
        <p className="font-sans text-[11px] font-bold text-amber-800">{title}</p>
        <p className="font-sans text-[11px] text-amber-700 leading-relaxed mt-0.5">{message}</p>
      </div>
    </div>
  )
}
