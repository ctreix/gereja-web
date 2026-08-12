import { useMemo, useCallback, useState, useEffect, useRef, type FormEvent, type ChangeEvent } from 'react'
import { ListFilter, Image as ImageIcon, Star, AlertTriangle, Camera, Search } from 'lucide-react'
import AppLayout from '@/components/AppLayout'
import FotoLightbox from '@/components/FotoLightbox'
import UploadField from '@/components/UploadField'
import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus'
import api, { getApiError } from '@/lib/api'
import { getImageUrl } from '@/lib/utils'
import { useImageUpload, validateImageFile } from '@/hooks/useImageUpload'
import { IMAGE_SPECS } from '@/lib/imageSpecs'
import type { Bidang, GaleriAlbum, GaleriFoto, Komisi } from '@/types'

// ─── Constants ────────────────────────────────────────────────────────────────

const emptyForm = {
  judul: '',
  deskripsi: '',
  status: 'draft' as 'publish' | 'draft',
  komisi_id: '',
  bidang_id: '',
}

const GALERI_FOTO_SPEC = IMAGE_SPECS.galeriFoto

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

/**
 * Determine if a given foto is the current album cover by comparing raw paths.
 */
function isCoverFoto(album: GaleriAlbum, foto: GaleriFoto): boolean {
  if (!album.cover_image && !album.image_url) return false
  const fotoUrl = foto.image_url || foto.data_url
  const coverUrl = album.cover_image || album.image_url
  return !!fotoUrl && !!coverUrl && fotoUrl === coverUrl
}

// ─── Album Card ───────────────────────────────────────────────────────────────

function AlbumCard({
  album,
  kaitan,
  onEdit,
  onDelete,
  onToggleStatus,
  onView,
}: {
  album: GaleriAlbum
  /** Entitas yang dikaitkan (Komisi/Bidang) untuk badge pada kartu */
  kaitan: { type: 'komisi' | 'bidang'; nama: string } | null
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
              src={getImageUrl(album.image_url) || getImageUrl(album.foto?.[0]?.image_url) || ''}
              alt={album.judul}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ImageIcon size={44} className="text-ink-300 opacity-30" />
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
          {kaitan && (
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium mb-3 ${kaitan.type === 'komisi' ? 'bg-gold-50 text-gold-700 border border-gold-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
              {kaitan.nama}
            </span>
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

// ─── Foto Thumbnail with Management Actions ───────────────────────────────────

function FotoThumb({ foto, album, onSetCover, onReplace, onMoveUp, onMoveDown, onDelete, isFirst, isLast, saving }: {
  foto: GaleriFoto
  album: GaleriAlbum
  onSetCover: (foto: GaleriFoto) => void
  onReplace: (foto: GaleriFoto) => void
  onMoveUp: (foto: GaleriFoto) => void
  onMoveDown: (foto: GaleriFoto) => void
  onDelete: (foto: GaleriFoto) => void
  isFirst: boolean
  isLast: boolean
  saving: boolean
}) {
  const cover = isCoverFoto(album, foto)

  return (
    <div className="relative group">
      {/* Image */}
      <div className="aspect-square rounded-xl overflow-hidden bg-ivory-100 border-2 transition-all duration-200"
        style={{ borderColor: cover ? '#CA9118' : '#EEE2CF' }}
      >
        <img
          src={getImageUrl(foto.image_url) || undefined}
          alt={foto.filename}
          className="w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
        />

        {/* Cover badge */}
        {cover && (
          <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-gold-600 text-white text-[9px] font-bold uppercase tracking-wider shadow-lg flex items-center gap-1">
            <Star size={9} fill="currentColor" /> Cover
          </div>
        )}

        {/* Hover actions overlay */}
        <div className="absolute inset-0 bg-ink-950/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-1 p-2">
          {!cover && (
            <button
              type="button"
              onClick={() => onSetCover(foto)}
              disabled={saving}
              className="w-full text-[10px] font-bold uppercase tracking-wider py-1.5 rounded-lg bg-gold-600/90 hover:bg-gold-600 text-white transition disabled:opacity-50"
            >
              Jadikan Cover
            </button>
          )}
          <button
            type="button"
            onClick={() => onReplace(foto)}
            disabled={saving}
            className="w-full text-[10px] font-bold uppercase tracking-wider py-1.5 rounded-lg bg-white/90 hover:bg-white text-ink-700 transition disabled:opacity-50"
          >
            Ganti Gambar
          </button>
        </div>
      </div>

      {/* Filename */}
      <p className="text-[10px] text-ink-400 mt-1 truncate px-0.5">{foto.filename}</p>

      {/* Reorder + Delete row */}
      <div className="flex items-center justify-between mt-1 gap-1">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onMoveUp(foto)}
            disabled={isFirst || saving}
            className="w-6 h-6 rounded-md bg-ivory-200 hover:bg-ivory-300 text-ink-500 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition text-xs font-bold"
            title="Naik"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => onMoveDown(foto)}
            disabled={isLast || saving}
            className="w-6 h-6 rounded-md bg-ivory-200 hover:bg-ivory-300 text-ink-500 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition text-xs font-bold"
            title="Turun"
          >
            ↓
          </button>
        </div>
        <button
          type="button"
          onClick={() => onDelete(foto)}
          disabled={saving}
          className="w-6 h-6 rounded-md bg-red-50 hover:bg-red-100 text-red-500 disabled:opacity-30 flex items-center justify-center transition text-xs"
          title="Hapus"
        >
          ✕
        </button>
      </div>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function AdminGaleriPage() {
  const [albums, setAlbums] = useState<GaleriAlbum[]>([])
  const [loading, setLoading] = useState(true)
  // Daftar Komisi & Bidang — untuk dropdown kaitan album + badge pada kartu
  const [komisiList, setKomisiList] = useState<Komisi[]>([])
  const [bidangList, setBidangList] = useState<Bidang[]>([])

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

  // ── Fetch Komisi & Bidang (untuk dropdown & badge kaitan) ───────────────
  const fetchKaitan = useCallback(async () => {
    try {
      const [k, b] = await Promise.all([
        api.get<Komisi[]>('/admin/komisi'),
        api.get<Bidang[]>('/admin/bidang'),
      ])
      setKomisiList(k.data)
      setBidangList(b.data)
    } catch {
      // Dropdown kaitan bersifat opsional — gagal muat tidak memblokir halaman
    }
  }, [])
  useEffect(() => { void fetchKaitan() }, [fetchKaitan])

  // Refetch diam-diam saat tab kembali aktif → dropdown & badge selalu segar
  // (konsisten dengan pola halaman lain: no-store + useRefetchOnFocus).
  const refreshKaitan = useCallback(() => { void fetchKaitan() }, [fetchKaitan])
  useRefetchOnFocus(refreshKaitan)

  /** Cari entitas yang dikaitkan album (untuk badge kartu). */
  const getKaitan = (album: GaleriAlbum) => {
    if (album.komisi_id) {
      const k = komisiList.find(c => c.id === album.komisi_id)
      return k ? { type: 'komisi' as const, nama: k.nama } : null
    }
    if (album.bidang_id) {
      const b = bidangList.find(x => x.id === album.bidang_id)
      return b ? { type: 'bidang' as const, nama: b.nama } : null
    }
    return null
  }

  // ── Filter album berdasarkan kaitan (Semua / Tanpa / Komisi / Bidang) ─────
  const [kaitanFilter, setKaitanFilter] = useState('all')

  const filteredAlbums = useMemo(() => {
    if (kaitanFilter === 'all') return albums
    if (kaitanFilter === 'unlinked') return albums.filter(a => !a.komisi_id && !a.bidang_id)
    if (kaitanFilter.startsWith('komisi:')) {
      const id = Number(kaitanFilter.slice('komisi:'.length))
      return albums.filter(a => a.komisi_id === id)
    }
    if (kaitanFilter.startsWith('bidang:')) {
      const id = Number(kaitanFilter.slice('bidang:'.length))
      return albums.filter(a => a.bidang_id === id)
    }
    return albums
  }, [albums, kaitanFilter])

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
      komisi_id: album.komisi_id ? String(album.komisi_id) : '',
      bidang_id: album.bidang_id ? String(album.bidang_id) : '',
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
  const coverUpload = useImageUpload(IMAGE_SPECS.galeriCover)

  // ── Validate a single file (reusable for multi-upload) ──────────────
  // Pakai validasi SHARED agar konsisten dengan UploadField & modul lain.
  const validateGaleriFoto = (file: File) => validateImageFile(file, GALERI_FOTO_SPEC)

  // ── Handle multiple image upload ────────────────────────────────────────
  const [multiUploadError, setMultiUploadError] = useState('')

  const handleImagesUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setMultiUploadError('')

    // Validate each file first
    const validItems: { file: File; dataUrl: string }[] = []
    for (let i = 0; i < files.length; i++) {
      const err = await validateGaleriFoto(files[i])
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
    // Album hanya boleh dikaitkan ke satu entitas: Komisi ATAU Bidang
    if (form.komisi_id && form.bidang_id) {
      setErrorMsg('Album hanya dapat dikaitkan ke satu entitas: pilih Komisi ATAU Bidang, tidak keduanya.')
      setTimeout(() => setErrorMsg(''), 6000)
      return
    }
    // Blokir submit bila cover terpilih tidak memenuhi spesifikasi / masih diproses
    if (coverUpload.error || coverUpload.isProcessing) {
      setErrorMsg(coverUpload.isProcessing ? 'Gambar masih diproses. Tunggu sebentar lalu coba lagi.' : 'Cover album tidak memenuhi spesifikasi (format, ukuran, atau resolusi). Periksa kembali file yang dipilih.')
      return
    }
    setSaving(true)
    setErrorMsg('')

    try {
      if (editingId) {
        // Update album via FormData
        const fd = new FormData()
        fd.append('judul', form.judul)
        fd.append('deskripsi', form.deskripsi)
        fd.append('status', form.status)
        // Kirim SELALU (boleh kosong) agar kaitan lama bisa dilepas — backend
        // (ConvertEmptyStringsToNull) mengubah '' → null sehingga update()
        // benar-benar menghapus komisi_id/bidang_id bila admin memilih kosong.
        fd.append('komisi_id', form.komisi_id || '')
        fd.append('bidang_id', form.bidang_id || '')
        if (coverUpload.file) {
          fd.append('cover_image', coverUpload.file)
        }
        // Use POST + _method: PUT for album updates with cover file upload (Laravel compatibility)
        fd.append('_method', 'PUT')
        await api.post(`/admin/galeri/${editingId}`, fd)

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
        // Kirim selalu (boleh kosong) — lihat komentar pada cabang update
        fd.append('komisi_id', form.komisi_id || '')
        fd.append('bidang_id', form.bidang_id || '')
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

  // ── Set cover from existing foto ───────────────────────────────────────
  const handleSetCover = async (foto: GaleriFoto) => {
    if (!editingId && !viewingAlbum) return
    const albumId = editingId || viewingAlbum?.id
    if (!albumId) return

    setSaving(true)
    try {
      await api.put(`/admin/galeri/${albumId}`, {
        cover_from_foto_id: foto.id,
      })
      // Refresh
      if (viewingAlbum) {
        const res = await api.get<GaleriAlbum>(`/admin/galeri/${viewingAlbum.id}`)
        setViewingAlbum(res.data)
        setAlbums(prev => prev.map(a => a.id === res.data.id ? res.data : a))
      } else {
        await fetchAlbums()
      }
      flash('Cover album berhasil diperbarui.')
    } catch (err) {
      setErrorMsg(getApiError(err, 'Gagal mengatur cover.'))
    } finally {
      setSaving(false)
    }
  }

  // ── Replace foto image ──────────────────────────────────────────────────
  const handleReplaceFoto = async (foto: GaleriFoto) => {
    // Create a hidden file input
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return

      const err = await validateGaleriFoto(file)
      if (err) {
        setErrorMsg(err)
        return
      }

      setSaving(true)
      setErrorMsg('')
      try {
        const fd = new FormData()
        fd.append('image', file)
        fd.append('filename', file.name)
        fd.append('_method', 'PUT')
        await api.post(`/admin/galeri-foto/${foto.id}`, fd)

        // Refresh
        if (viewingAlbum) {
          const res = await api.get<GaleriAlbum>(`/admin/galeri/${viewingAlbum.id}`)
          setViewingAlbum(res.data)
          setAlbums(prev => prev.map(a => a.id === res.data.id ? res.data : a))
        }
        flash('Foto berhasil diganti.')
      } catch (err) {
        setErrorMsg(getApiError(err, 'Gagal mengganti foto.'))
      } finally {
        setSaving(false)
      }
    }
    input.click()
  }

  // ── Move foto up/down (reorder) ─────────────────────────────────────────
  const handleMoveFoto = async (foto: GaleriFoto, direction: 'up' | 'down') => {
    if (!viewingAlbum) return
    const fotos = [...viewingAlbum.foto]
    const idx = fotos.findIndex(f => f.id === foto.id)
    if (idx === -1) return

    const newIdx = direction === 'up' ? idx - 1 : idx + 1
    if (newIdx < 0 || newIdx >= fotos.length) return

    // Swap urutan
    const temp = fotos[idx].urutan
    fotos[idx] = { ...fotos[idx], urutan: fotos[newIdx].urutan }
    fotos[newIdx] = { ...fotos[newIdx], urutan: temp }

    setSaving(true)
    try {
      await api.post('/admin/galeri-foto/reorder', {
        items: [
          { id: fotos[idx].id, urutan: fotos[idx].urutan },
          { id: fotos[newIdx].id, urutan: fotos[newIdx].urutan },
        ],
      })
      // Refresh
      const res = await api.get<GaleriAlbum>(`/admin/galeri/${viewingAlbum.id}`)
      setViewingAlbum(res.data)
      setAlbums(prev => prev.map(a => a.id === res.data.id ? res.data : a))
      flash('Urutan foto berhasil diubah.')
    } catch (err) {
      setErrorMsg(getApiError(err, 'Gagal mengubah urutan foto.'))
    } finally {
      setSaving(false)
    }
  }

  // ── Delete foto ─────────────────────────────────────────────────────────
  const handleDeleteFoto = async (foto: GaleriFoto) => {
    if (!confirm('Hapus foto ini?')) return
    setSaving(true)
    try {
      await api.delete(`/admin/galeri-foto/${foto.id}`)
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
    } finally {
      setSaving(false)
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

      {/* Kaitkan ke Komisi / Bidang — opsional, saling eksklusif */}
      <div>
        <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Kaitkan ke Kegiatan <span className="text-ink-400 font-normal">(opsional)</span></label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <select
              value={form.komisi_id}
              onChange={e => setForm(f => ({ ...f, komisi_id: e.target.value, bidang_id: e.target.value ? '' : f.bidang_id }))}
              className="input-admin"
            >
              <option value="">— Tidak dikaitkan ke Komisi —</option>
              {komisiList.map(k => (
                <option key={k.id} value={k.id}>{k.nama}</option>
              ))}
            </select>
          </div>
          <div>
            <select
              value={form.bidang_id}
              onChange={e => setForm(f => ({ ...f, bidang_id: e.target.value, komisi_id: e.target.value ? '' : f.komisi_id }))}
              className="input-admin"
            >
              <option value="">— Tidak dikaitkan ke Bidang —</option>
              {bidangList.map(b => (
                <option key={b.id} value={b.id}>{b.nama}</option>
              ))}
            </select>
          </div>
        </div>
        <p className="text-xs text-ink-400 mt-1.5">
          Album ini akan tampil sebagai "Dokumentasi Kegiatan" di halaman Komisi / Bidang yang dipilih.
        </p>
      </div>

      {/* Cover Image with UploadField */}
      <UploadField
        label="Cover Album"
        upload={coverUpload}
        existingUrl={existingCover || undefined}
        spec={IMAGE_SPECS.galeriCover}
        saving={saving}
      />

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
        <div className="mt-2 mb-3 p-3 rounded-xl bg-gold-50/70 border border-gold-200/60">
          <p className="font-sans text-[10px] font-bold uppercase tracking-[0.12em] text-gold-700 mb-2">
            Panduan Gambar — {IMAGE_SPECS.galeriFoto.module}
          </p>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white/70 rounded-lg px-2.5 py-1.5 border border-gold-200/40">
              <p className="font-sans text-[9px] font-bold uppercase tracking-[0.1em] text-gold-600">Ukuran</p>
              <p className="font-sans text-xs font-semibold text-ink-800 mt-0.5">{IMAGE_SPECS.galeriFoto.recommended}</p>
            </div>
            <div className="bg-white/70 rounded-lg px-2.5 py-1.5 border border-gold-200/40">
              <p className="font-sans text-[9px] font-bold uppercase tracking-[0.1em] text-gold-600">Format</p>
              <p className="font-sans text-xs font-semibold text-ink-800 mt-0.5">{IMAGE_SPECS.galeriFoto.formats}</p>
            </div>
            <div className="bg-white/70 rounded-lg px-2.5 py-1.5 border border-gold-200/40">
              <p className="font-sans text-[9px] font-bold uppercase tracking-[0.1em] text-gold-600">Maks</p>
              <p className="font-sans text-xs font-semibold text-ink-800 mt-0.5">{IMAGE_SPECS.galeriFoto.maxSizeMB} MB</p>
            </div>
          </div>
        </div>

        {multiUploadError && (
          <p className="mt-2 text-red-600 text-xs flex items-center gap-1.5"><AlertTriangle size={13} className="shrink-0" /> {multiUploadError}</p>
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
      {/* Lightbox — komponen bersama FotoLightbox */}
      {lightboxFoto && lightboxIndex >= 0 && (
        <FotoLightbox
          foto={lightboxFoto}
          allFotos={lightboxImages}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxFoto(null)}
          onPrev={lightboxPrev}
          onNext={lightboxNext}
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
                ? kaitanFilter === 'all'
                  ? `Kelola album dokumentasi kegiatan • ${albums.length} album`
                  : `Kelola album dokumentasi kegiatan • ${filteredAlbums.length} dari ${albums.length} album`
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
                <Camera size={40} className="mx-auto mb-3 text-ink-300" />
                <p className="font-display font-bold text-ink-950 text-lg mb-2">Belum ada album</p>
                <p className="text-ink-500">
                  Klik "+ Album Baru" untuk mendokumentasikan kegiatan gereja.
                </p>
              </div>
            ) : (
              <>
                {/* Toolbar filter kaitan */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ListFilter size={16} className="text-ink-400 shrink-0" />
                    <select
                      value={kaitanFilter}
                      onChange={e => setKaitanFilter(e.target.value)}
                      className="input-admin !w-auto !py-2 text-sm"
                      aria-label="Filter album berdasarkan kaitan"
                    >
                      <option value="all">Semua Album ({albums.length})</option>
                      <option value="unlinked">Tanpa Kaitan</option>
                      {komisiList.length > 0 && (
                        <optgroup label="Komisi">
                          {komisiList.map(k => (
                            <option key={k.id} value={`komisi:${k.id}`}>{k.nama}</option>
                          ))}
                        </optgroup>
                      )}
                      {bidangList.length > 0 && (
                        <optgroup label="Bidang">
                          {bidangList.map(b => (
                            <option key={b.id} value={`bidang:${b.id}`}>{b.nama}</option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                    {kaitanFilter !== 'all' && (
                      <button
                        onClick={() => setKaitanFilter('all')}
                        className="text-xs font-medium text-gold-700 hover:text-gold-800 underline underline-offset-2 transition-colors"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <span className="text-xs text-ink-400">
                    Menampilkan {filteredAlbums.length} dari {albums.length} album
                  </span>
                </div>

                {filteredAlbums.length === 0 ? (
                  <div className="glass p-8 text-center">
                    <Search size={40} className="mx-auto mb-3 text-ink-300" />
                    <p className="font-display font-bold text-ink-950 text-lg mb-2">Tidak ada album untuk filter ini</p>
                    <p className="text-ink-500">Pilih kaitan lain atau reset filter untuk melihat semua album.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredAlbums.map(album => (
                      <AlbumCard
                        key={album.id}
                        album={album}
                        kaitan={getKaitan(album)}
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
          </>
        )}

        {/* ── View: Foto Grid with Management ────────────────────── */}
        {view === 'fotos' && viewingAlbum && (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button onClick={() => { setView('list'); setViewingAlbum(null) }} className="btn-admin btn-admin-ghost">
                  ← Kembali
                </button>
                <div>
                  <h2 className="font-display font-bold text-ink-950 text-xl">{viewingAlbum.judul}</h2>
                  <p className="text-ink-400 text-sm">
                    {viewingAlbum.foto.length} foto • {formatDate(viewingAlbum.created_at)}
                  </p>
                </div>
              </div>
            </div>

            {viewingAlbum.deskripsi && (
              <p className="text-ink-500 text-sm leading-relaxed bg-ivory-100 rounded-xl p-4">{viewingAlbum.deskripsi}</p>
            )}

            {/* Upload photos */}
            <div className="glass p-5">
              <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Tambah Foto Baru</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={async (e) => {
                  const files = e.target.files
                  if (!files || files.length === 0) return

                  for (let i = 0; i < files.length; i++) {
                    const err = await validateGaleriFoto(files[i])
                    if (err) {
                      setErrorMsg(err)
                      if (e.target) (e.target as HTMLInputElement).value = ''
                      return
                    }
                  }

                  setSaving(true)
                  try {
                    for (let i = 0; i < files.length; i++) {
                      const fotoFd = new FormData()
                      fotoFd.append('album_id', String(viewingAlbum.id))
                      fotoFd.append('image', files[i])
                      await api.post('/admin/galeri-foto', fotoFd)
                    }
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
              <p className="text-xs text-ink-400 mt-1">Bisa pilih banyak foto sekaligus (CTRL+klik / Shift+klik). Format: JPG, PNG, WebP, GIF. Maks 5 MB per foto.</p>
              <div className="mt-2 p-3 rounded-xl bg-gold-50/70 border border-gold-200/60">
                <p className="font-sans text-[10px] font-bold uppercase tracking-[0.12em] text-gold-700 mb-2">
                  Panduan Gambar — {IMAGE_SPECS.galeriFoto.module}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <div className="bg-white/70 rounded-lg px-2.5 py-1.5 border border-gold-200/40">
                    <p className="font-sans text-[9px] font-bold uppercase tracking-[0.1em] text-gold-600">Ukuran</p>
                    <p className="font-sans text-xs font-semibold text-ink-800 mt-0.5">{IMAGE_SPECS.galeriFoto.recommended}</p>
                  </div>
                  <div className="bg-white/70 rounded-lg px-2.5 py-1.5 border border-gold-200/40">
                    <p className="font-sans text-[9px] font-bold uppercase tracking-[0.1em] text-gold-600">Format</p>
                    <p className="font-sans text-xs font-semibold text-ink-800 mt-0.5">{IMAGE_SPECS.galeriFoto.formats}</p>
                  </div>
                  <div className="bg-white/70 rounded-lg px-2.5 py-1.5 border border-gold-200/40">
                    <p className="font-sans text-[9px] font-bold uppercase tracking-[0.1em] text-gold-600">Maks</p>
                    <p className="font-sans text-xs font-semibold text-ink-800 mt-0.5">{IMAGE_SPECS.galeriFoto.maxSizeMB} MB</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Foto Grid with actions */}
            {viewingAlbum.foto.length === 0 ? (
              <div className="glass p-8 text-center">
                <Camera size={40} className="mx-auto mb-3 text-ink-300" />
                <p className="text-ink-500 font-medium">Belum ada foto dalam album ini.</p>
                <p className="text-ink-400 text-sm mt-1">Upload foto menggunakan form di atas.</p>
              </div>
            ) : (
              <div>
                <p className="font-sans text-xs font-medium text-ink-400 mb-3 uppercase tracking-wider">
                  {viewingAlbum.foto.length} Foto — hover untuk aksi
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {viewingAlbum.foto.map((foto, idx) => (
                    <div key={foto.id} onClick={() => openLightbox(foto, viewingAlbum.foto)} className="cursor-pointer">
                      <FotoThumb
                        foto={foto}
                        album={viewingAlbum}
                        onSetCover={handleSetCover}
                        onReplace={handleReplaceFoto}
                        onMoveUp={() => handleMoveFoto(foto, 'up')}
                        onMoveDown={() => handleMoveFoto(foto, 'down')}
                        onDelete={() => handleDeleteFoto(foto)}
                        isFirst={idx === 0}
                        isLast={idx === viewingAlbum.foto.length - 1}
                        saving={saving}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── View: Create / Edit Form ──────────────────────────── */}
        {(view === 'create' || view === 'edit') && renderForm()}

      </div>
    </AppLayout>
  )
}
