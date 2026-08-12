import { useState, useEffect, useCallback, type FormEvent } from 'react'
import { Users } from 'lucide-react'
import AppLayout from '@/components/AppLayout'
import UploadField from '@/components/UploadField'
import api, { getApiError } from '@/lib/api'
import { useImageUpload, createUploadFormData, sendUploadRequest } from '@/hooks/useImageUpload'
import { IMAGE_SPECS } from '@/lib/imageSpecs'
import type { Pengurus } from '@/types'

const KATEGORI = [
  { value: 'gembala_sidang', label: 'Gembala Sidang' },
  { value: 'majelis', label: 'Majelis' },
  { value: 'komisi', label: 'Komisi' },
]

interface PengurusForm {
  nama_panggilan: string
  nama_lengkap: string
  tempat_lahir: string
  tanggal_lahir: string
  jabatan: string
  kategori: 'gembala_sidang' | 'majelis' | 'komisi'
  komisi_id: number | null
  deskripsi: string
  urutan: number
  status: 'draft' | 'publish'
}

const defaultForm: PengurusForm = {
  nama_panggilan: '', nama_lengkap: '', tempat_lahir: '', tanggal_lahir: '',
  jabatan: '', kategori: 'majelis',
  komisi_id: null, deskripsi: '',
  urutan: 0, status: 'publish',
}

export default function AdminPengurusPage() {
  const [items, setItems] = useState<Pengurus[]>([])
  const [komisiList, setKomisiList] = useState<{ id: number; nama: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Pengurus | null>(null)
  const [filterKategori, setFilterKategori] = useState<string>('')
  const [form, setForm] = useState(defaultForm)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [saving, setSaving] = useState(false)
  const foto = useImageUpload(IMAGE_SPECS.pengurus)

  const loadData = useCallback(async () => {
    try {
      const url = filterKategori ? `/admin/pengurus?kategori=${filterKategori}` : '/admin/pengurus'
      const res = await api.get<Pengurus[]>(url)
      setItems(res.data)
      return res.data
    } catch {
      setErrorMsg('Gagal memuat data pengurus.')
      return []
    } finally {
      setLoading(false)
    }
  }, [filterKategori])

  const loadKomisi = async () => {
    try {
      const res = await api.get<{ id: number; nama: string }[]>('/admin/komisi')
      setKomisiList(res.data)
    } catch { /* silent */ }
  }

  useEffect(() => { loadData() }, [loadData])
  useEffect(() => { loadKomisi() }, [])

  const flash = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000) }
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))
  const openCreate = () => { setEditing(null); setForm(defaultForm); foto.clear(); setFormOpen(true) }
  const openEdit = (item: Pengurus) => {
    setEditing(item)
    setForm({
      nama_panggilan: item.nama_panggilan || '', nama_lengkap: item.nama_lengkap || item.nama,
      tempat_lahir: item.tempat_lahir || '', tanggal_lahir: item.tanggal_lahir || '',
      jabatan: item.jabatan, kategori: item.kategori,
      komisi_id: item.komisi_id, deskripsi: item.deskripsi || '',
      urutan: item.urutan, status: item.status || 'publish',
    })
    foto.clear()
    setFormOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    // Blokir submit bila file terpilih tidak memenuhi spesifikasi / masih diproses
    if (foto.error || foto.isProcessing) {
      setErrorMsg(foto.isProcessing ? 'Gambar masih diproses. Tunggu sebentar lalu coba lagi.' : 'Foto tidak memenuhi spesifikasi (format, ukuran, atau resolusi). Periksa kembali file yang dipilih.')
      return
    }
    setSaving(true)
    try {
      const isUpdate = !!editing
      const fd = createUploadFormData(
        {
          nama_panggilan: form.nama_panggilan, nama_lengkap: form.nama_lengkap,
          tempat_lahir: form.tempat_lahir, tanggal_lahir: form.tanggal_lahir || '',
          jabatan: form.jabatan, kategori: form.kategori,
          komisi_id: form.komisi_id, deskripsi: form.deskripsi,
          urutan: form.urutan, status: form.status,
        },
        'foto', foto.file, isUpdate
      )

      const endpoint = isUpdate ? `/admin/pengurus/${editing!.id}` : '/admin/pengurus'
      await sendUploadRequest(endpoint, fd)

      flash(isUpdate ? 'Pengurus berhasil diperbarui.' : 'Pengurus berhasil ditambahkan.')
      await loadData()
      setFormOpen(false); setEditing(null); setForm(defaultForm); foto.clear()
    } catch (err) {
      flash(getApiError(err, 'Gagal menyimpan pengurus.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus pengurus ini?')) return
    try { await api.delete(`/admin/pengurus/${id}`); flash('Pengurus berhasil dihapus.'); await loadData() }
    catch (err) { flash(getApiError(err, 'Gagal menghapus pengurus.')) }
  }

  const kategoriLabel = (k: string) => KATEGORI.find(kat => kat.value === k)?.label || k
  const badgeColor = (k: string) => {
    const colors: Record<string, string> = {
      gembala_sidang: 'bg-gold-600 text-white',
      majelis: 'bg-ivory-200 text-ink-700',
      komisi: 'bg-gold-50 text-gold-700 border border-gold-200',
    }
    return colors[k] || 'bg-ivory-200 text-ink-600'
  }

  if (loading) return <AppLayout><div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between page-header flex-wrap gap-3">
          <div>
            <h1>Pengurus Gereja</h1>
            <p>Kelola struktur organisasi gereja &bull; {items.length} pengurus</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={filterKategori}
              onChange={e => { setFilterKategori(e.target.value); setLoading(true) }}
              className="input-admin !w-auto !py-1.5 text-xs"
            >
              <option value="">Semua Kategori</option>
              {KATEGORI.map(k => <option key={k.value} value={k.value}>{k.label}</option>)}
            </select>
            <button onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate}
              className="btn-admin btn-admin-primary shrink-0">
              {formOpen && !editing ? 'Batal' : '+ Tambah Pengurus'}
            </button>
          </div>
        </div>

        {successMsg && <div className="p-3 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 text-sm">{successMsg}</div>}
        {errorMsg && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{errorMsg}</div>}

        {formOpen && (
          <div className="glass p-6">
            <h2 className="font-display font-bold text-ink-950 text-lg mb-5">{editing ? 'Edit Pengurus' : 'Tambah Pengurus Baru'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Nama Panggilan <span className="text-ink-400 font-normal">(opsional — fallback: nama lengkap)</span></label>
                  <input type="text" value={form.nama_panggilan} onChange={e => set('nama_panggilan', e.target.value)} placeholder="Pdt. Andi" className="input-admin" />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Nama Lengkap *</label>
                  <input type="text" value={form.nama_lengkap} onChange={e => set('nama_lengkap', e.target.value)} required placeholder="Pdt. Andi Setiawan, M.Th." className="input-admin" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Tempat Lahir <span className="text-ink-400 font-normal">(opsional)</span></label>
                  <input type="text" value={form.tempat_lahir} onChange={e => set('tempat_lahir', e.target.value)} placeholder="Batu" className="input-admin" />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Tanggal Lahir <span className="text-ink-400 font-normal">(opsional)</span></label>
                  <input type="date" value={form.tanggal_lahir} onChange={e => set('tanggal_lahir', e.target.value)} className="input-admin" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Jabatan *</label>
                  <input type="text" value={form.jabatan} onChange={e => set('jabatan', e.target.value)} required placeholder="Gembala Sidang / Sekretaris" className="input-admin" />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Kategori *</label>
                  <select value={form.kategori} onChange={e => set('kategori', e.target.value)} className="input-admin">
                    {KATEGORI.map(k => <option key={k.value} value={k.value}>{k.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Urutan</label>
                  <input type="number" value={form.urutan} onChange={e => set('urutan', parseInt(e.target.value) || 0)} min={0} className="input-admin" />
                </div>
                {form.kategori === 'komisi' && (
                  <div>
                    <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Komisi (opsional)</label>
                    <select value={form.komisi_id || ''} onChange={e => set('komisi_id', e.target.value ? parseInt(e.target.value) : null)} className="input-admin">
                      <option value="">— Tidak terikat komisi —</option>
                      {komisiList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
                    </select>
                  </div>
                )}
              </div>
              <UploadField label="Foto" upload={foto} existingUrl={editing?.foto} spec={IMAGE_SPECS.pengurus} saving={saving} />
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Deskripsi (opsional)</label>
                <textarea value={form.deskripsi} onChange={e => set('deskripsi', e.target.value)} rows={2} placeholder="Deskripsi singkat..." className="input-admin" />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Status</label>
                <select value={form.status} onChange={e => set('status', e.target.value)} className="input-admin">
                  <option value="publish">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }} className="btn-admin btn-admin-ghost flex-1">Batal</button>
                <button type="submit" disabled={saving} className="btn-admin btn-admin-primary flex-1 disabled:opacity-60">
                  {saving ? 'Mengunggah...' : (editing ? 'Perbarui Pengurus' : 'Simpan Pengurus')}
                </button>
              </div>
            </form>
          </div>
        )}

        {items.length === 0 ? (
          <div className="glass p-8 text-center"><Users size={40} className="mx-auto mb-3 text-ink-300" /><p className="text-ink-500 font-medium">Belum ada data pengurus.</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map(item => (
              <div key={item.id} className="glass p-5 hover:shadow-[0_8px_28px_rgba(18,18,17,0.07)] transition-shadow duration-300">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-ivory-100 overflow-hidden shrink-0 flex items-center justify-center">
                    {item.foto ? (
                      <img src={item.foto} alt={item.nama} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl text-ink-300 font-bold">{item.nama.charAt(0)}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-ink-950 text-base truncate">{item.nama_panggilan || item.nama}</h3>
                    <p className="text-ink-500 text-sm truncate">{item.nama_lengkap || item.nama}</p>
                    <p className="text-ink-400 text-xs mt-0.5">{item.jabatan}</p>
                    <span className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${badgeColor(item.kategori)}`}>
                      {kategoriLabel(item.kategori)}
                    </span>
                  </div>
                </div>
                {item.deskripsi && <p className="text-ink-400 text-xs leading-relaxed line-clamp-2 mb-3">{item.deskripsi}</p>}
                <div className="flex gap-2 pt-3 border-t border-ivory-200/60">
                  <button onClick={() => openEdit(item)} className="btn-admin btn-admin-ghost btn-admin-sm flex-1">Edit</button>
                  <button onClick={() => handleDelete(item.id)} className="btn-admin btn-admin-danger btn-admin-sm">Hapus</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
