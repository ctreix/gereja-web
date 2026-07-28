import { useState, useEffect, type FormEvent, type ChangeEvent, useRef } from 'react'
import AppLayout from '@/components/AppLayout'
import api, { getApiError } from '@/lib/api'
import { useImageUpload, formatFileSize } from '@/hooks/useImageUpload'
import type { GaleriAlbum, GaleriFoto } from '@/types'

// ─── Constants ────────────────────────────────────────────────────────────────

const emptyForm = {
  judul: '',
  deskripsi: '',
  status: 'draft' as 'publish' | 'draft',
}

const ALLOWED_FORMATS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
const MAX_FILE_SIZE = 5 * 1024 * 1024

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('id-ID', {
      day: '2-digit', month: 'long', year: 'numeric',
    })
  } catch {
    return iso
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// ─── Lightbox Component ───────────────────────────────────────────────────────

function FotoLightbox({
  foto,
  albumJudul,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
}: {
  foto: GaleriFoto
  albumJudul: string
  onClose: () => void
  onPrev?: () => void
  onNext?: () => void
  hasPrev: boolean
  hasNext: boolean
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(16px)' }}
      onClick={onClose}
    >
      <div className="relative w-full max-w-4xl max-h-[90vh]" onClick={e => e.stopPropagation()}>
        {/* Close button */}
        <button
          onClick={onClose}
          aria-label="Tutup"
          className="absolute -top-14 right-0 w-12 h-12 rounded-2xl bg-ink-950/60 hover:bg-ink-950 flex items-center justify-center text-white text-xl font-bold transition z-10"
        >
          ✕
        </button>

        {/* Image */}
        <div className="flex items-center justify-center max-h-[80vh] overflow-hidden rounded-2xl bg-ink-950 border border-ivory-200/20">
          <img
            src={foto.image_url}
            alt={foto.filename}
            className="max-w-full max-h-[80vh] object-contain rounded-2xl"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        </div>

        {/* Caption */}
        <p className="text-center text-white font-semibold mt-4 text-lg truncate px-4">
          {foto.filename}
        </p>
        <p className="text-center text-ivory-400 text-sm">
          {albumJudul}
        </p>

        {/* Navigation */}
        <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between pointer-events-none px-2">
          {hasPrev && onPrev && (
            <button
              onClick={onPrev}
              className="pointer-events-auto w-12 h-12 rounded-full bg-ink-950/60 hover:bg-ink-950 flex items-center justify-center text-white text-2xl transition"
              aria-label="Sebelumnya"
            >
              ‹
            </button>
          )}
          {hasNext && onNext && (
            <button
              onClick={onNext}
              className="pointer-events-auto w-12 h-12 rounded-full bg-ink-950/60 hover:bg-ink-950 flex items-center justify-center text-white text-2xl transition"
              aria-label="Berikutnya"
            >
              ›
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Album Card ───────────────────────────────────────────────────────────────

function AlbumCard({
  album,
  onEdit,
  onDelete,
  onToggleStatus,
  onView,
}: {
  album: GaleriAlbum
  onEdit: () => void
  onDelete: () => void
  onToggleStatus: () => void
  onView: () => void
}) {
  return (
    <div className="glass overflow-hidden group hover:shadow-lg hover:shadow-ink-950/10 transition-all duration-300">
      {/* Cover */}
      <button onClick={onView} className="w-full cursor-pointer">
        <div className="aspect-[4/3] bg-ivory-200 relative overflow-hidden">
          {(album.image_url || album.foto?.[0]?.image_url) ? (
            <img
              src={album.image_url || album.foto?.[0]?.image_url || ''}
              alt={album.judul}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-5xl opacity-30">🖼️</span>
            </div>
          )}
          {/* Photo count badge */}
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-ink-950/70 text-white text-xs font-medium backdrop-blur-sm">
            {album.foto.length} foto
          </div>
          {/* Status badge */}
          <div className="absolute top-3 left-3">
            <span className={`badge-admin ${album.status === 'publish' ? 'badge-publish' : 'badge-draft'}`}>
              {album.status === 'publish' ? 'Published' : 'Draft'}
            </span>
          </div>
        </div>
      </button>

      {/* Info */}
      <div className="p-4">
        <button onClick={onView} className="cursor-pointer w-full text-left">
          <h3 className="font-display font-bold text-ink-950 text-base leading-snug mb-1 group-hover:text-gold-600 transition-colors">
            {album.judul}
          </h3>
          <p className="text-ink-400 text-xs mb-2">{formatDate(album.created_at)}</p>
          {album.deskripsi && (
            <p className="text-ink-500 text-sm leading-relaxed line-clamp-2 mb-3">
              {album.deskripsi}
            </p>
          )}
        </button>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2 border-t border-ivory-200/60">
          <button onClick={onEdit} className="btn-admin btn-admin-ghost btn-admin-sm flex-1">
            Edit
          </button>
          <button
            onClick={onToggleStatus}
            className={`btn-admin btn-admin-sm flex-1 ${album.status === 'publish' ? 'text-ink-500 bg-ivory-200 hover:bg-ivory-300' : 'text-gold-600 bg-gold-50 hover:bg-gold-100'}`}
          >
            {album.status === 'publish' ? 'Unpublish' : 'Publish'}
          </button>
          <button onClick={onDelete} className="btn-admin btn-admin-danger btn-admin-sm">
            Hapus
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── All Photos View (in Album) ──────────────────────────────────────────────

function AlbumFotoGrid({
  album,
  onBack,
  onFotoClick,
}: {
  album: GaleriAlbum
  onBack: () => void
  onFotoClick: (foto: GaleriFoto) => void
}) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="btn-admin btn-admin-ghost">
            ← Kembali
          </button>
          <div>
            <h2 className="font-display font-bold text-ink-950 text-xl">{album.judul}</h2>
            <p className="text-ink-400 text-sm">
              {album.foto.length} foto • {formatDate(album.created_at)}
            </p>
          </div>
        </div>
      </div>

      {album.deskripsi && (
        <p className="text-ink-500 text-sm leading-relaxed">{album.deskripsi}</p>
      )}

      {/* Foto Grid */}
      {album.foto.length === 0 ? (            <div className="glass p-8 text-center">
          <p className="text-4xl mb-3">📸</p>
          <p className="text-ink-500 font-medium">Belum ada foto dalam album ini.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {album.foto.map(foto => (
            <button
              key={foto.id}
              onClick={() => onFotoClick(foto)}
              className="aspect-square rounded-xl overflow-hidden bg-ivory-100 border border-ivory-200 hover:border-gold-400/50 transition-all duration-200 cursor-pointer group"
            >
              <img
                src={foto.image_url}
                alt={foto.filename}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function AdminGaleriPage() {
  const [albums, setAlbums] = useState<GaleriAlbum[]>([])
  const [loading, setLoading] = useState(true)

  // View state: 'list' | 'create' | 'edit' | 'fotos'
  const [view, setView] = useState<'list' | 'create' | 'edit' | 'fotos'>('list')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [viewingAlbum, setViewingAlbum] = useState<GaleriAlbum | null>(null)

  // Form state
  const [form, setForm] = useState(emptyForm)

  // Existing cover image URL when editing (from album)
  const [existingCover, setExistingCover] = useState('')

  const [newImageFiles, setNewImageFiles] = useState<{ file: File; dataUrl: string }[]>([])
  const [saving, setSaving] = useState(false)

  // Lightbox
  const [lightboxFoto, setLightboxFoto] = useState<GaleriFoto | null>(null)
  const [lightboxIndex, setLightboxIndex] = useState(-1)
  const [lightboxImages, setLightboxImages] = useState<GaleriFoto[]>([])

  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)

  const flash = (msg: string) => {
    setSuccessMsg(msg)
    setTimeout(() => setSuccessMsg(''), 3000)
  }

  // ── Fetch albums from API ─────────────────────────────────────────────
  const fetchAlbums = async () => {
    setLoading(true)
    try {
      const res = await api.get<GaleriAlbum[]>('/admin/galeri')
      setAlbums(res.data)
    } catch {
      setErrorMsg('Gagal memuat data galeri.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAlbums() }, [])

  // ── Open create form ────────────────────────────────────────────────────
  const openCreate = () => {
    setView('create')
    setEditingId(null)
    setForm(emptyForm)
    setExistingCover('')
    coverUpload.clear()
    setNewImageFiles([])
    setMultiUploadError('')
  }

  // ── Open edit form ──────────────────────────────────────────────────────
  const openEdit = (album: GaleriAlbum) => {
    setView('edit')
    setEditingId(album.id)
    setForm({
      judul: album.judul,
      deskripsi: album.deskripsi || '',
      status: album.status,
    })
    setExistingCover(album.image_url || album.foto?.[0]?.image_url || '')
    coverUpload.clear()
    setNewImageFiles([])
  }

  // ── Open foto viewer ────────────────────────────────────────────────────
  const openFotos = (album: GaleriAlbum) => {
    setViewingAlbum(album)
    setView('fotos')
  }

  // ── Handle cover upload ─────────────────────────────────────────────────
  const coverUpload = useImageUpload()

  const handleCoverUpload = (e: ChangeEvent<HTMLInputElement>) => {
    coverUpload.handleFile(e.target.files?.[0])
  }

  // ── Validate a single file (reusable for multi-upload) ──────────────
  const validateImageFile = (file: File): string | null => {
    if (!ALLOWED_FORMATS.includes(file.type)) {
      return `Format "${file.type || 'tidak dikenal'}" tidak didukung. Gunakan JPG, PNG, WebP, GIF, atau AVIF.`
    }
    if (file.size > MAX_FILE_SIZE) {
      return `Ukuran "${file.name}" terlalu besar (${formatFileSize(file.size)}). Maksimal 5 MB per file.`
    }
    return null
  }

  // ── Handle multiple image upload ────────────────────────────────────────
  const [multiUploadError, setMultiUploadError] = useState('')

  const handleImagesUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setMultiUploadError('')

    // Validate each file first
    const validItems: { file: File; dataUrl: string }[] = []
    for (let i = 0; i < files.length; i++) {
      const err = validateImageFile(files[i])
      if (err) {
        setMultiUploadError(err)
        if (fileInputRef.current) fileInputRef.current.value = ''
        return // Stop on first invalid file
      }
      const dataUrl = await readFileAsDataUrl(files[i])
      validItems.push({ file: files[i], dataUrl })
    }
    setNewImageFiles(prev => [...prev, ...validItems])
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // ── Remove a new image ──────────────────────────────────────────────────
  const removeNewImage = (index: number) => {
    setNewImageFiles(prev => prev.filter((_, i) => i !== index))
  }

  // ── Submit ──────────────────────────────────────────────────────────────
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.judul.trim()) return
    setSaving(true)
    setErrorMsg('')

    try {
      if (editingId) {
        // Update album via FormData
        const fd = new FormData()
        fd.append('judul', form.judul)
        fd.append('deskripsi', form.deskripsi)
        fd.append('status', form.status)
        if (coverUpload.file) {
          fd.append('cover_image', coverUpload.file)
        } else if (existingCover) {
          fd.append('cover_image', existingCover)
        }
        await api.put(`/admin/galeri/${editingId}`, fd)

        // Upload new photos if any via FormData
        for (const item of newImageFiles) {
          const fotoFd = new FormData()
          fotoFd.append('album_id', String(editingId))
          fotoFd.append('image', item.file)
          fotoFd.append('filename', item.file.name)
          await api.post('/admin/galeri-foto', fotoFd)
        }

        flash('Album berhasil diperbarui.')
      } else {
        // Create album via FormData
        const fd = new FormData()
        fd.append('judul', form.judul)
        fd.append('deskripsi', form.deskripsi)
        fd.append('status', form.status)
        if (coverUpload.file) {
          fd.append('cover_image', coverUpload.file)
        }
        const res = await api.post<{ data: GaleriAlbum }>('/admin/galeri', fd)
        const newAlbum = res.data.data

        // Upload photos via FormData
        for (const item of newImageFiles) {
          const fotoFd = new FormData()
          fotoFd.append('album_id', String(newAlbum.id))
          fotoFd.append('image', item.file)
          fotoFd.append('filename', item.file.name)
          await api.post('/admin/galeri-foto', fotoFd)
        }

        flash('Album berhasil ditambahkan.')
      }

      // Reload albums
      await fetchAlbums()
      setView('list')
      setEditingId(null)
      setForm(emptyForm)
      setExistingCover('')
      coverUpload.clear()
      setNewImageFiles([])
    } catch (err) {
      setErrorMsg(getApiError(err, 'Gagal menyimpan album. Silakan coba lagi.'))
    } finally {
      setSaving(false)
    }
  }

  // ── Toggle publish status ───────────────────────────────────────────────
  const toggleStatus = async (album: GaleriAlbum) => {
    setErrorMsg('')
    try {
      await api.put(`/admin/galeri/${album.id}`, {
        ...album,
        status: album.status === 'publish' ? 'draft' : 'publish',
      })
      await fetchAlbums()
      flash('Status album berhasil diubah.')
    } catch (err) {
      setErrorMsg(getApiError(err, 'Gagal mengubah status album.'))
    }
  }

  // ── Delete album ────────────────────────────────────────────────────────
  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus album ini? Semua foto di dalamnya akan ikut terhapus.')) return
    setErrorMsg('')
    try {
      await api.delete(`/admin/galeri/${id}`)
      await fetchAlbums()
      flash('Album berhasil dihapus.')
    } catch (err) {
      setErrorMsg(getApiError(err, 'Gagal menghapus album.'))
    }
  }

  // ── Delete foto ─────────────────────────────────────────────────────────
  const handleDeleteFoto = async (fotoId: number) => {
    if (!confirm('Hapus foto ini?')) return
    try {
      await api.delete(`/admin/galeri-foto/${fotoId}`)
      // Refresh the viewing album
      if (viewingAlbum) {
        const res = await api.get<GaleriAlbum>(`/admin/galeri/${viewingAlbum.id}`)
        setViewingAlbum(res.data)
        // Also update albums list
        setAlbums(prev => prev.map(a => a.id === res.data.id ? res.data : a))
      }
      flash('Foto berhasil dihapus.')
    } catch (err) {
      setErrorMsg(getApiError(err, 'Gagal menghapus foto.'))
    }
  }

  // ── Open lightbox from foto grid ────────────────────────────────────────
  const openLightbox = (foto: GaleriFoto, images: GaleriFoto[]) => {
    const idx = images.findIndex(f => f.id === foto.id)
    setLightboxFoto(foto)
    setLightboxIndex(idx)
    setLightboxImages(images)
  }

  const lightboxPrev = () => {
    const newIdx = lightboxIndex - 1
    if (newIdx >= 0) {
      setLightboxFoto(lightboxImages[newIdx])
      setLightboxIndex(newIdx)
    }
  }

  const lightboxNext = () => {
    const newIdx = lightboxIndex + 1
    if (newIdx < lightboxImages.length) {
      setLightboxFoto(lightboxImages[newIdx])
      setLightboxIndex(newIdx)
    }
  }

  // ── Render Form ─────────────────────────────────────────────────────────

  const renderForm = () => (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div>
        <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Judul Album *</label>
        <input
          type="text"
          value={form.judul}
          onChange={e => setForm(f => ({ ...f, judul: e.target.value }))}
          required
          placeholder="Ibadah Raya Minggu / Youth Camp 2026 / dll."
          className="input-admin"
        />
      </div>

      <div>
        <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Deskripsi</label>
        <textarea
          value={form.deskripsi}
          onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))}
          rows={3}
          placeholder="Cerita singkat tentang kegiatan ini..."
          className="input-admin"
          style={{ resize: 'vertical' }}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Status</label>
          <select
            value={form.status}
            onChange={e => setForm(f => ({ ...f, status: e.target.value as 'publish' | 'draft' }))}
            className="input-admin"
          >
            <option value="draft">Draft (Tidak tampil)</option>
            <option value="publish">Published (Tampil)</option>
          </select>
        </div>
      </div>

      {/* Cover Image */}
      <div>
        <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Cover Album</label>
        <input
          ref={coverInputRef}
          type="file"
          accept="image/*"
          onChange={handleCoverUpload}
          className="w-full text-sm text-ink-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-gold-600 file:text-white hover:file:bg-gold-500 file:cursor-pointer cursor-pointer file:transition"
        />
        <p className="text-xs text-ink-400 mt-1">Format: JPG, PNG, WebP, GIF. Maks 5 MB.</p>
        {coverUpload.error && (
          <p className="mt-2 text-red-600 text-xs flex items-center gap-1">⚠️ {coverUpload.error}</p>
        )}
        {coverUpload.isProcessing && (
          <p className="mt-2 text-gold-600 text-xs flex items-center gap-1">
            <span className="w-3 h-3 border-2 border-gold-600 border-t-transparent rounded-full animate-spin" />
            Memproses gambar...
          </p>
        )}
        {(coverUpload.preview || existingCover) && (
          <div className="mt-3 relative inline-block">
            <img
              src={coverUpload.preview || existingCover}
              alt="Cover preview"
              className="h-32 w-48 object-cover rounded-xl border border-ivory-200"
            />
            <button
              type="button"
              onClick={() => { coverUpload.clear() }}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500/80 hover:bg-red-500 text-white text-xs flex items-center justify-center transition"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Multiple Images */}
      <div>
        <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">
          Upload Foto ({newImageFiles.length} foto dipilih)
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleImagesUpload}
          className="w-full text-sm text-ink-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-gold-600 file:text-white hover:file:bg-gold-500 file:cursor-pointer cursor-pointer file:transition"
        />
        <p className="text-xs text-ink-400 mt-1">Bisa pilih banyak foto sekaligus (CTRL+klik / Shift+klik). Format: JPG, PNG, WebP, GIF. Maks 5 MB per foto.</p>

        {multiUploadError && (
          <p className="mt-2 text-red-600 text-xs flex items-center gap-1">⚠️ {multiUploadError}</p>
        )}

        {/* New images preview */}
        {newImageFiles.length > 0 && (
          <div className="mt-3">
            <p className="text-xs text-ink-400 mb-2">Foto baru akan ditambahkan:</p>
            <div className="flex flex-wrap gap-2">
              {newImageFiles.map((item, idx) => (
                <div key={idx} className="relative group">
                  <img
                    src={item.dataUrl}
                    alt={item.file.name}
                    className="h-20 w-20 object-cover rounded-lg border border-gold-400/50"
                  />
                  <button
                    type="button"
                    onClick={() => removeNewImage(idx)}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500/80 hover:bg-red-500 text-white text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Submit */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => { setView('list'); setEditingId(null); setForm(emptyForm); setExistingCover(''); coverUpload.clear(); setNewImageFiles([]); setMultiUploadError('') }}
          disabled={saving}
          className="btn-admin btn-admin-ghost flex-1"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={saving}
          className="btn-admin btn-admin-primary flex-1"
        >
          {saving ? 'Menyimpan...' : (editingId ? 'Perbarui Album' : 'Simpan Album')}
        </button>
      </div>
    </form>
  )

  // ── Main Render ────────────────────────────────────────────────────────

  return (
    <AppLayout>
      {/* Lightbox */}
      {lightboxFoto && (
        <FotoLightbox
          foto={lightboxFoto}
          albumJudul={viewingAlbum?.judul || ''}
          onClose={() => setLightboxFoto(null)}
          onPrev={lightboxPrev}
          onNext={lightboxNext}
          hasPrev={lightboxIndex > 0}
          hasNext={lightboxIndex < lightboxImages.length - 1}
        />
      )}

      <div className="space-y-6">

        {/* ── Header ─────────────────────────────────────────────── */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-header">
              <span>Galeri</span>
            </h1>
            <p className="text-ink-400 text-sm mt-1">
              {view === 'list'
                ? `Kelola album dokumentasi kegiatan • ${albums.length} album`
                : view === 'fotos'
                  ? 'Lihat foto dalam album'
                  : editingId ? 'Edit album' : 'Buat album baru'}
            </p>
          </div>
          {view === 'list' && (
            <button onClick={openCreate} className="btn-admin btn-admin-primary">
              + Album Baru
            </button>
          )}
        </div>

        {successMsg && (
          <div className="p-3 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 text-sm">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
            {errorMsg}
          </div>
        )}

        {/* Loading */}
        {loading && view === 'list' && (
          <div className="flex items-center gap-3 text-ink-400 py-10">
            <div className="w-5 h-5 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
            Memuat data galeri...
          </div>
        )}

        {/* ── View: Album List ──────────────────────────────────── */}
        {view === 'list' && !loading && (
          <>
            {albums.length === 0 ? (
              <div className="glass p-8 text-center">
                <p className="text-4xl mb-3">📸</p>
                <p className="font-display font-bold text-ink-950 text-lg mb-2">Belum ada album</p>
                <p className="text-ink-500">
                  Klik "+ Album Baru" untuk mendokumentasikan kegiatan gereja.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {albums.map(album => (
                  <AlbumCard
                    key={album.id}
                    album={album}
                    onEdit={() => openEdit(album)}
                    onDelete={() => handleDelete(album.id)}
                    onToggleStatus={() => toggleStatus(album)}
                    onView={() => openFotos(album)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* ── View: Foto Grid ────────────────────────────────────── */}
        {view === 'fotos' && viewingAlbum && (
          <div className="space-y-6">
            <AlbumFotoGrid
              album={viewingAlbum}
              onBack={() => { setView('list'); setViewingAlbum(null) }}
              onFotoClick={(foto) => openLightbox(foto, viewingAlbum.foto)}
            />
            {/* Add photo & delete from album view */}
            <div className="glass p-6">
              <h3 className="font-display font-semibold text-ink-950 text-lg mb-4">Kelola Foto</h3>

              {/* Upload photos */}
              <div className="mb-4">
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Tambah Foto Baru</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={async (e) => {
                    const files = e.target.files
                    if (!files || files.length === 0) return

                    // Validate each file before uploading
                    for (let i = 0; i < files.length; i++) {
                      const err = validateImageFile(files[i])
                      if (err) {
                        setErrorMsg(err)
                        if (e.target) (e.target as HTMLInputElement).value = ''
                        return
                      }
                    }

                    setSaving(true)
                    try {
                      // Upload each file via FormData (file storage)
                      for (let i = 0; i < files.length; i++) {
                        const fotoFd = new FormData()
                        fotoFd.append('album_id', String(viewingAlbum.id))
                        fotoFd.append('image', files[i])
                        fotoFd.append('filename', files[i].name)
                        await api.post('/admin/galeri-foto', fotoFd)
                      }
                      // Refresh album
                      const res = await api.get<GaleriAlbum>(`/admin/galeri/${viewingAlbum.id}`)
                      setViewingAlbum(res.data)
                      setAlbums(prev => prev.map(a => a.id === res.data.id ? res.data : a))
                      flash(`${files.length} foto berhasil ditambahkan.`)
                    } catch (err) {
                      setErrorMsg(getApiError(err, 'Gagal mengunggah foto.'))
                    } finally {
                      setSaving(false)
                    }
                    if (e.target) (e.target as HTMLInputElement).value = ''
                  }}
                  className="w-full text-sm text-ink-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-gold-600 file:text-white hover:file:bg-gold-500 file:cursor-pointer cursor-pointer file:transition"
                />
              </div>

              {/* Delete photos */}
              {viewingAlbum.foto.length > 0 && (
                <div>
                  <p className="text-sm text-ink-500 mb-2">Klik foto untuk menghapus:</p>
                  <div className="flex flex-wrap gap-2">
                    {viewingAlbum.foto.map(foto => (
                      <div key={foto.id} className="relative group">                          <img
                            src={foto.image_url}
                            alt={foto.filename}
                            className="h-16 w-16 object-cover rounded-lg border border-ivory-200"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                          />
                        <button
                          type="button"
                          onClick={() => handleDeleteFoto(foto.id)}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500/80 hover:bg-red-500 text-white text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── View: Create / Edit Form ──────────────────────────── */}
        {(view === 'create' || view === 'edit') && renderForm()}

      </div>
    </AppLayout>
  )
}
