import { useState, useEffect, type FormEvent } from 'react'
import { Sparkles } from 'lucide-react'
import AppLayout from '@/components/AppLayout'
import UploadField from '@/components/UploadField'
import api, { getApiError } from '@/lib/api'
import { useImageUpload, createUploadFormData, sendUploadRequest } from '@/hooks/useImageUpload'
import { IMAGE_SPECS } from '@/lib/imageSpecs'
import { getImageUrl } from '@/lib/utils'
import type { EventGereja } from '@/types'

const defaultForm = {
  nama: '',
  deskripsi: '',
  status: 'publish' as 'draft' | 'publish',
  tampil_sampai: '',
}

const hariIni = () => new Date().toISOString().slice(0, 10)
const formatTanggal = (t: string) => new Date(t).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })

/**
 * Admin — Event Gereja (revisi klien 2026-10-28): konten bebas yang tampil di
 * beranda antara Jadwal & Komisi. Pola sama dengan Admin Berita.
 */
export default function AdminEventPage() {
  const [items, setItems] = useState<EventGereja[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<EventGereja | null>(null)
  const [form, setForm] = useState(defaultForm)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [saving, setSaving] = useState(false)
  const cover = useImageUpload(IMAGE_SPECS.event)

  const loadData = async () => {
    try { const res = await api.get<EventGereja[]>('/admin/event'); setItems(res.data); setErrorMsg('') }
    catch { setErrorMsg('Gagal memuat data event.') }
    finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])

  const flash = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000) }
  const set = (k: keyof typeof defaultForm, v: string) => setForm(f => ({ ...f, [k]: v }))
  const openCreate = () => { setEditing(null); setForm(defaultForm); cover.clear(); setErrorMsg(''); setFormOpen(true) }
  const openEdit = (item: EventGereja) => {
    setEditing(item)
    setForm({ nama: item.nama, deskripsi: item.deskripsi ?? '', status: item.status, tampil_sampai: item.tampil_sampai ?? '' })
    cover.clear(); setErrorMsg(''); setFormOpen(true)
  }
  const tutupForm = () => { setFormOpen(false); setEditing(null) }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (cover.error || cover.isProcessing) {
      setErrorMsg(cover.isProcessing ? 'Gambar masih diproses. Tunggu sebentar lalu coba lagi.' : 'Gambar cover tidak memenuhi spesifikasi (format, ukuran, atau resolusi). Periksa kembali file yang dipilih.')
      return
    }
    setSaving(true)
    try {
      const isUpdate = !!editing
      const fd = createUploadFormData(
        { nama: form.nama, deskripsi: form.deskripsi, status: form.status, tampil_sampai: form.tampil_sampai || null },
        'cover',
        cover.file,
        isUpdate,
      )
      await sendUploadRequest(isUpdate ? `/admin/event/${editing!.id}` : '/admin/event', fd)
      flash(isUpdate ? 'Event berhasil diperbarui.' : 'Event berhasil ditambahkan.')
      await loadData()
      tutupForm(); setForm(defaultForm); cover.clear()
    } catch (err) {
      setErrorMsg(getApiError(err, 'Gagal menyimpan event.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus event ini?')) return
    try { await api.delete(`/admin/event/${id}`); flash('Event berhasil dihapus.'); await loadData() }
    catch (err) { setErrorMsg(getApiError(err, 'Gagal menghapus event.')) }
  }

  const togglePublish = async (item: EventGereja) => {
    try {
      await api.put(`/admin/event/${item.id}`, {
        nama: item.nama, deskripsi: item.deskripsi, tampil_sampai: item.tampil_sampai,
        status: item.status === 'publish' ? 'draft' : 'publish',
      })
      await loadData()
    } catch (err) { setErrorMsg(getApiError(err, 'Gagal mengubah status.')) }
  }

  // Status tampil di website (untuk kolom tabel)
  const keterangan = (item: EventGereja) => {
    if (item.status !== 'publish') return { teks: 'Tidak tampil (Draft)', kelas: 'text-ink-400' }
    if (item.tampil_sampai && item.tampil_sampai < hariIni()) return { teks: `Berakhir ${formatTanggal(item.tampil_sampai)}`, kelas: 'text-ink-400' }
    if (item.tampil_sampai) return { teks: `Tampil s.d. ${formatTanggal(item.tampil_sampai)}`, kelas: 'text-green-700' }
    return { teks: 'Tampil di beranda', kelas: 'text-green-700' }
  }

  if (loading) return <AppLayout><div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between page-header">
          <div>
            <h1>Event Gereja</h1>
            <p>Konten event yang tampil di beranda (di antara Jadwal & Komisi) &bull; <span className="text-gold-600 font-semibold">{items.filter(i => keterangan(i).kelas === 'text-green-700').length} sedang tampil</span></p>
          </div>
          <button onClick={formOpen && !editing ? tutupForm : openCreate} className="btn-admin btn-admin-primary">
            {formOpen && !editing ? 'Batal' : '+ Tambah Event'}
          </button>
        </div>

        {successMsg && <div className="p-3 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 text-sm">{successMsg}</div>}
        {errorMsg && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{errorMsg}</div>}

        {formOpen && (
          <div className="glass p-6">
            <h2 className="font-display font-bold text-ink-950 text-lg mb-5">{editing ? 'Edit Event' : 'Tambah Event Baru'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Nama Event</label>
                <input type="text" value={form.nama} onChange={e => set('nama', e.target.value)} required maxLength={255} placeholder="Mis. Retreat Pemuda 2026" className="input-admin" />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Deskripsi</label>
                <textarea value={form.deskripsi} onChange={e => set('deskripsi', e.target.value)} rows={5} maxLength={5000} placeholder="Jelaskan event ini: kegiatan, waktu, tempat, cara mendaftar, dll." className="input-admin" />
              </div>
              <UploadField label="Gambar Cover / Poster" upload={cover} existingUrl={getImageUrl(editing?.cover)} spec={IMAGE_SPECS.event} saving={saving} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Status</label>
                  <select value={form.status} onChange={e => set('status', e.target.value)} className="input-admin">
                    <option value="publish">Publish (tampil di website)</option>
                    <option value="draft">Draft (disembunyikan)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Tampilkan sampai tanggal <span className="text-ink-400 font-normal">(opsional)</span></label>
                  <input type="date" value={form.tampil_sampai} onChange={e => set('tampil_sampai', e.target.value)} className="input-admin" />
                  <p className="text-ink-400 text-xs mt-1.5">Setelah tanggal ini event otomatis hilang dari website. Kosongkan bila tampil terus. Tanggal ini tidak terlihat oleh jemaat.</p>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={tutupForm} className="btn-admin btn-admin-ghost flex-1">Batal</button>
                <button type="submit" disabled={saving} className="btn-admin btn-admin-primary flex-1 disabled:opacity-60">
                  {saving ? 'Mengunggah...' : (editing ? 'Perbarui Event' : 'Simpan Event')}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="glass overflow-hidden">
          {items.length === 0 ? (
            <div className="p-8 text-center"><Sparkles size={40} className="mx-auto mb-3 text-ink-300" /><p className="text-ink-500 font-medium">Belum ada event. Klik "+ Tambah Event" untuk memulai. Selama belum ada event, bagian Event tidak muncul di beranda.</p></div>
          ) : (
            <table className="table-admin">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Di Website</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => {
                  const ket = keterangan(item)
                  const c = getImageUrl(item.cover)
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-xl overflow-hidden bg-ivory-100 border border-ivory-200 shrink-0 flex items-center justify-center">
                            {c ? <img src={c} alt="" className="w-full h-full object-cover" /> : <Sparkles size={18} className="text-ink-300" />}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-ink-900">{item.nama}</p>
                            <p className="text-ink-400 text-xs mt-0.5 max-w-sm truncate">{item.deskripsi || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className={`text-xs font-medium ${ket.kelas}`}>{ket.teks}</td>
                      <td>
                        <button onClick={() => togglePublish(item)}
                          className={`badge-admin cursor-pointer transition ${item.status === 'publish' ? 'badge-publish' : 'badge-draft'}`}>
                          {item.status === 'publish' ? '✓ Publish' : 'Draft'}
                        </button>
                      </td>
                      <td className="text-right space-x-2 whitespace-nowrap">
                        <button onClick={() => openEdit(item)} className="btn-admin btn-admin-ghost btn-admin-sm">Edit</button>
                        <button onClick={() => handleDelete(item.id)} className="btn-admin btn-admin-danger btn-admin-sm">Hapus</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
