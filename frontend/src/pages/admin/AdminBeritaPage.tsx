import { useState, useEffect, type FormEvent } from 'react'
import { Newspaper } from 'lucide-react'
import AppLayout from '@/components/AppLayout'
import UploadField from '@/components/UploadField'
import api, { getApiError } from '@/lib/api'
import { useImageUpload, createUploadFormData, sendUploadRequest } from '@/hooks/useImageUpload'
import { IMAGE_SPECS } from '@/lib/imageSpecs'

interface Berita {
  id: number
  judul: string
  kategori: string
  isi_berita: string
  thumbnail?: string | null
  tanggal: string
  status: 'draft' | 'publish'
  created_at: string
}

/**
 * Revisi klien (2026-10-28): 2 jenis berita.
 * - Event  → kategori disimpan persis "Event" (KKR, Natal, …) — muncul di menu Event
 * - Konten → kategori = tipe konten bebas (pilih yang ada / ketik tipe baru)
 *
 * Revisi 2026-10-30: tipe default "Berita" (bukan Pengumuman); pilihan tipe
 * memakai <select> — <datalist> sebelumnya hanya menampilkan opsi yang cocok
 * dengan isian, jadi terlihat seolah hanya ada "Pengumuman".
 */
const KATEGORI_EVENT = 'Event'
const TIPE_KONTEN_BAWAAN = ['Berita', 'Pengumuman', 'Renungan', 'Kesaksian', 'Warta Jemaat', 'Sosial', 'Misi']
const TIPE_DEFAULT = 'Berita'
const TIPE_BARU = '__baru__'
const isEvent = (k: string) => k.trim().toLowerCase() === 'event'

const defaultForm = {
  judul: '', kategori: TIPE_DEFAULT, isi_berita: '',
  tanggal: new Date().toISOString().slice(0, 10),
  status: 'draft' as 'draft' | 'publish',
}

export default function AdminBeritaPage() {
  const [items, setItems] = useState<Berita[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Berita | null>(null)
  const [form, setForm] = useState(defaultForm)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [saving, setSaving] = useState(false)
  const thumbnail = useImageUpload(IMAGE_SPECS.berita)

  const loadData = async () => {
    try { const res = await api.get<Berita[]>('/admin/berita'); setItems(res.data); return res.data }
    catch { setErrorMsg('Gagal memuat data berita.'); return [] }
    finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])

  const flash = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000) }
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))
  // Tipe konten = bawaan + yang sudah pernah dipakai (selain Event)
  const tipeKontenList = Array.from(new Set([...TIPE_KONTEN_BAWAAN, ...items.map(i => i.kategori).filter(k => !isEvent(k))]))
  const jenisForm = isEvent(form.kategori) ? 'event' : 'konten'
  const [tipeTerakhir, setTipeTerakhir] = useState(TIPE_DEFAULT)
  // Mode ketik tipe baru (dipilih lewat opsi "Tipe lain…")
  const [ketikTipe, setKetikTipe] = useState(false)
  const pilihJenis = (j: 'event' | 'konten') => {
    if (j === 'event') { if (!isEvent(form.kategori)) setTipeTerakhir(form.kategori); set('kategori', KATEGORI_EVENT) }
    else set('kategori', tipeTerakhir)
  }
  const openCreate = () => { setKetikTipe(false); setTipeTerakhir(TIPE_DEFAULT); setEditing(null); setForm(defaultForm); thumbnail.clear(); setFormOpen(true) }
  const openEdit = (item: Berita) => { setKetikTipe(false); setTipeTerakhir(isEvent(item.kategori) ? TIPE_DEFAULT : item.kategori); setEditing(item); setForm({ judul: item.judul, kategori: item.kategori, isi_berita: item.isi_berita, tanggal: item.tanggal, status: item.status }); thumbnail.clear(); setFormOpen(true) }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    // Blokir submit bila file terpilih tidak memenuhi spesifikasi / masih diproses
    if (thumbnail.error || thumbnail.isProcessing) {
      setErrorMsg(thumbnail.isProcessing ? 'Gambar masih diproses. Tunggu sebentar lalu coba lagi.' : 'Thumbnail tidak memenuhi spesifikasi (format, ukuran, atau resolusi). Periksa kembali file yang dipilih.')
      return
    }
    if (!form.kategori.trim()) {
      setErrorMsg('Isi tipe konten terlebih dahulu (mis. Berita, Renungan).')
      return
    }
    setErrorMsg('')
    setSaving(true)
    try {
      const isUpdate = !!editing
      const fd = createUploadFormData(
        { judul: form.judul, kategori: isEvent(form.kategori) ? KATEGORI_EVENT : form.kategori.trim(), isi_berita: form.isi_berita, tanggal: form.tanggal, status: form.status },
        'thumbnail',
        thumbnail.file,
        isUpdate
      )

      const endpoint = isUpdate ? `/admin/berita/${editing!.id}` : '/admin/berita'
      await sendUploadRequest(endpoint, fd)

      flash(isUpdate ? 'Berita berhasil diperbarui.' : 'Berita berhasil ditambahkan.')
      await loadData()

      setFormOpen(false); setEditing(null); setForm(defaultForm); thumbnail.clear()
    } catch (err) {
      flash(getApiError(err, 'Gagal menyimpan berita.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus berita ini?')) return
    try { await api.delete(`/admin/berita/${id}`); flash('Berita berhasil dihapus.'); await loadData() }
    catch (err) { flash(getApiError(err, 'Gagal menghapus berita.')) }
  }

  const togglePublish = async (item: Berita) => {
    try { await api.put(`/admin/berita/${item.id}`, { ...item, status: item.status === 'publish' ? 'draft' : 'publish' }); await loadData() }
    catch (err) { flash(getApiError(err, 'Gagal mengubah status.')) }
  }

  if (loading) return <AppLayout><div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between page-header">
          <div>
            <h1>Berita Gereja</h1>
            <p>Kelola berita dan pengumuman gereja &bull; <span className="text-gold-600 font-semibold">{items.filter(i => i.status === 'publish').length} dipublikasikan</span></p>
          </div>
          <button onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate}
            className="btn-admin btn-admin-primary">
            {formOpen && !editing ? 'Batal' : '+ Tambah Berita'}
          </button>
        </div>

        {successMsg && <div className="p-3 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 text-sm">{successMsg}</div>}
        {errorMsg && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{errorMsg}</div>}

        {formOpen && (
          <div className="glass p-6">
            <h2 className="font-display font-bold text-ink-950 text-lg mb-5">{editing ? 'Edit Berita' : 'Tambah Berita Baru'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Judul Berita</label>
                <input type="text" value={form.judul} onChange={e => set('judul', e.target.value)} required placeholder="Masukkan judul berita" className="input-admin" />
              </div>
              {/* Jenis berita (revisi 2026-10-28) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Jenis</label>
                  <div className="grid grid-cols-2 gap-2">
                    {([['event', '✨ Event', 'KKR, Natal, acara khusus'], ['konten', '📝 Konten', 'Berita, pengumuman, renungan, dll']] as const).map(([j, label, ket]) => (
                      <button key={j} type="button" onClick={() => pilihJenis(j)} aria-pressed={jenisForm === j}
                        className={`rounded-xl border px-3 py-2.5 text-left transition ${jenisForm === j ? 'border-gold-500 bg-gold-50 ring-2 ring-gold-500/20' : 'border-ivory-200 bg-white hover:border-gold-300'}`}>
                        <span className="block font-sans text-sm font-semibold text-ink-900">{label}</span>
                        <span className="block font-sans text-[11px] text-ink-400">{ket}</span>
                      </button>
                    ))}
                  </div>
                </div>
                {jenisForm === 'konten' ? (
                  <div>
                    <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Tipe Konten</label>
                    {ketikTipe ? (
                      <div className="flex gap-2">
                        <input type="text" value={form.kategori} maxLength={100} required autoFocus
                          onChange={e => { set('kategori', e.target.value); setTipeTerakhir(e.target.value) }}
                          placeholder="Ketik nama tipe baru (mis. Kesaksian)" className="input-admin" />
                        <button type="button" onClick={() => { setKetikTipe(false); set('kategori', TIPE_DEFAULT); setTipeTerakhir(TIPE_DEFAULT) }}
                          className="btn-admin btn-admin-ghost shrink-0">Batal</button>
                      </div>
                    ) : (
                      <select value={tipeKontenList.includes(form.kategori) ? form.kategori : TIPE_DEFAULT}
                        onChange={e => {
                          if (e.target.value === TIPE_BARU) { setKetikTipe(true); set('kategori', ''); return }
                          set('kategori', e.target.value); setTipeTerakhir(e.target.value)
                        }}
                        className="input-admin">
                        {tipeKontenList.map(k => <option key={k} value={k}>{k}</option>)}
                        <option value={TIPE_BARU}>➕ Tipe lain…</option>
                      </select>
                    )}
                    <p className="text-ink-400 text-xs mt-1.5">Pilih "Tipe lain…" untuk membuat tipe baru. Tipe otomatis muncul sebagai filter di halaman Berita.</p>
                  </div>
                ) : (
                  <div className="flex items-end">
                    <p className="text-ink-500 text-xs leading-relaxed bg-gold-50/60 border border-gold-200 rounded-xl px-3 py-2.5">
                      Berita jenis <strong>Event</strong> tampil saat jemaat membuka menu <strong>Event</strong> di website.
                    </p>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Tanggal</label>
                  <input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} className="input-admin" />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Status</label>
                  <select value={form.status} onChange={e => set('status', e.target.value)} className="input-admin">
                    <option value="draft">Draft</option>
                    <option value="publish">Publish</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Isi Berita</label>
                <textarea value={form.isi_berita} onChange={e => set('isi_berita', e.target.value)} required rows={4} placeholder="Isi berita..." className="input-admin" />
              </div>
              <UploadField
                label="Thumbnail (opsional)"
                upload={thumbnail}
                existingUrl={editing?.thumbnail}
                spec={IMAGE_SPECS.berita}
                saving={saving}
              />
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }} className="btn-admin btn-admin-ghost flex-1">Batal</button>
                <button type="submit" disabled={saving} className="btn-admin btn-admin-primary flex-1 disabled:opacity-60">
                  {saving ? 'Mengunggah...' : (editing ? 'Perbarui Berita' : 'Simpan Berita')}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="glass overflow-hidden">
          {items.length === 0 ? (
            <div className="p-8 text-center"><Newspaper size={40} className="mx-auto mb-3 text-ink-300" /><p className="text-ink-500 font-medium">Belum ada berita. Klik "+ Tambah Berita" untuk memulai.</p></div>
          ) : (
            <table className="table-admin">
              <thead>
                <tr>
                  <th>Judul</th>
                  <th>Kategori</th>
                  <th>Tanggal</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td>
                      <p className="font-semibold text-ink-900">{item.judul}</p>
                      <p className="text-ink-400 text-xs mt-0.5 max-w-sm truncate">{item.isi_berita}</p>
                    </td>
                    <td><span className="badge-admin bg-gold-50 text-gold-700 border border-gold-200">{item.kategori}</span></td>
                    <td className="text-ink-400">{new Date(item.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}</td>
                    <td>
                      <button onClick={() => togglePublish(item)}
                        className={`badge-admin cursor-pointer transition ${item.status === 'publish' ? 'badge-publish' : 'badge-draft'}`}>
                        {item.status === 'publish' ? '✓ Publish' : 'Draft'}
                      </button>
                    </td>
                    <td className="text-right space-x-2">
                      <button onClick={() => openEdit(item)} className="btn-admin btn-admin-ghost btn-admin-sm">Edit</button>
                      <button onClick={() => handleDelete(item.id)} className="btn-admin btn-admin-danger btn-admin-sm">Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
