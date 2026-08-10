import { useState, useEffect, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import UploadField from '@/components/UploadField'
import api, { getApiError } from '@/lib/api'
import { useImageUpload, createUploadFormData, sendUploadRequest } from '@/hooks/useImageUpload'
import { IMAGE_SPECS } from '@/lib/imageSpecs'
import type { Bidang, AnggotaBidang } from '@/types'

const defaultForm = {
  nama: '', ketua: '', deskripsi: '', icon: '', warna: '',
  urutan: 0, status: 'publish' as 'draft' | 'publish',
}

export default function AdminBidangPage() {
  const [items, setItems] = useState<Bidang[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Bidang | null>(null)
  const [form, setForm] = useState(defaultForm)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  // Error validasi per-field dari respons 422 server (mis. nama → duplikat)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)
  const [expandedId, setExpandedId] = useState<number | null>(null)

  const foto = useImageUpload(IMAGE_SPECS.bidang)

  // ── Anggota state ───────────────────────────────────────────────────────
  const [anggotaList, setAnggotaList] = useState<AnggotaBidang[]>([])
  const [anggotaFormOpen, setAnggotaFormOpen] = useState(false)
  const [editAnggota, setEditAnggota] = useState<AnggotaBidang | null>(null)
  const [anggotaForm, setAnggotaForm] = useState({ nama: '', jabatan: '' })
  const anggotaFoto = useImageUpload(IMAGE_SPECS.anggotaBidang)
  const [savingAnggota, setSavingAnggota] = useState(false)
  const [anggotaFieldErrors, setAnggotaFieldErrors] = useState<Record<string, string[]>>({})

  const loadData = async () => {
    try { const res = await api.get<Bidang[]>('/admin/bidang'); setItems(res.data); return res.data }
    catch { setErrorMsg('Gagal memuat data bidang.'); return [] }
    finally { setLoading(false) }
  }

  useEffect(() => { loadData() }, [])

  const flash = (msg: string) => { setSuccessMsg(msg); setErrorMsg(''); setTimeout(() => setSuccessMsg(''), 3000) }
  const clearFieldErrors = () => setFieldErrors({})
  const fieldErr = (key: string) => fieldErrors[key]?.[0]
  const set = (k: string, v: any) => {
    // Hapus error validasi field yang sedang diubah
    setFieldErrors(fe => {
      if (!fe[k]) return fe
      const next = { ...fe }
      Object.keys(next).forEach(key => { if (key === k || key.startsWith(`${k}.`)) delete next[key] })
      return next
    })
    setForm(f => ({ ...f, [k]: v }))
  }
  const openCreate = () => { setEditing(null); setForm(defaultForm); foto.clear(); clearFieldErrors(); setFormOpen(true) }
  const openEdit = (item: Bidang) => {
    setEditing(item)
    setForm({
      nama: item.nama, ketua: item.ketua, deskripsi: item.deskripsi || '',
      icon: item.icon || '', warna: item.warna || '',
      urutan: item.urutan, status: item.status || 'publish',
    })
    foto.clear()
    clearFieldErrors()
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
        { nama: form.nama, ketua: form.ketua, deskripsi: form.deskripsi, icon: form.icon, warna: form.warna, urutan: form.urutan, status: form.status },
        'foto', foto.file, isUpdate
      )
      const endpoint = isUpdate ? `/admin/bidang/${editing!.id}` : '/admin/bidang'
      await sendUploadRequest(endpoint, fd)
      flash(isUpdate ? 'Bidang berhasil diperbarui.' : 'Bidang berhasil ditambahkan.')
      await loadData()
      setFormOpen(false); setEditing(null); setForm(defaultForm); foto.clear(); clearFieldErrors()
    } catch (err) {
      // Tampilkan error validasi 422 per-field (pesan jelas dari server, mis. duplikat nama)
      const axiosErr = err as { response?: { data?: { errors?: Record<string, string[]> } } }
      if (axiosErr.response?.data?.errors) setFieldErrors(axiosErr.response.data.errors)
      setErrorMsg(getApiError(err, 'Gagal menyimpan bidang.'))
      setTimeout(() => setErrorMsg(''), 8000)
    }
    finally { setSaving(false) }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus bidang ini?')) return
    try { await api.delete(`/admin/bidang/${id}`); flash('Bidang berhasil dihapus.'); await loadData() }
    catch (err) { flash(getApiError(err, 'Gagal menghapus bidang.')) }
  }

  // ── Anggota handlers ────────────────────────────────────────────────────
  const loadAnggota = async (bidangId: number) => {
    try { const res = await api.get<AnggotaBidang[]>(`/admin/anggota-bidang?bidang_id=${bidangId}`); setAnggotaList(res.data) }
    catch { setAnggotaList([]) }
  }

  const toggleAnggota = (bidangId: number) => {
    if (expandedId === bidangId) { setExpandedId(null); return }
    setExpandedId(bidangId)
    loadAnggota(bidangId)
  }

  const clearAnggotaFieldErrors = () => setAnggotaFieldErrors({})
  const anggotaFieldErr = (key: string) => anggotaFieldErrors[key]?.[0]
  const setAnggota = (k: string, v: string) => {
    // Hapus error validasi field anggota yang sedang diubah
    setAnggotaFieldErrors(fe => {
      if (!fe[k]) return fe
      const next = { ...fe }
      Object.keys(next).forEach(key => { if (key === k || key.startsWith(`${k}.`)) delete next[key] })
      return next
    })
    setAnggotaForm(f => ({ ...f, [k]: v }))
  }

  const openAnggotaCreate = () => {
    setEditAnggota(null); setAnggotaForm({ nama: '', jabatan: '' })
    anggotaFoto.clear(); clearAnggotaFieldErrors(); setAnggotaFormOpen(true)
  }

  const openAnggotaEdit = (a: AnggotaBidang) => {
    setEditAnggota(a)
    setAnggotaForm({ nama: a.nama, jabatan: a.jabatan || '' })
    anggotaFoto.clear(); clearAnggotaFieldErrors(); setAnggotaFormOpen(true)
  }

  const saveAnggota = async () => {
    if (!anggotaForm.nama.trim() || expandedId === null) return
    // Blokir simpan bila file terpilih tidak memenuhi spesifikasi / masih diproses
    if (anggotaFoto.error || anggotaFoto.isProcessing) {
      flash(anggotaFoto.isProcessing ? 'Gambar masih diproses. Tunggu sebentar lalu coba lagi.' : 'Foto anggota tidak memenuhi spesifikasi (format, ukuran, atau resolusi).')
      return
    }
    setSavingAnggota(true)
    try {
      const fd = new FormData()
      fd.append('bidang_id', String(expandedId))
      fd.append('nama', anggotaForm.nama)
      fd.append('jabatan', anggotaForm.jabatan)
      if (anggotaFoto.file) fd.append('foto', anggotaFoto.file)

      if (editAnggota) {
        fd.append('_method', 'PUT')
        await api.post(`/admin/anggota-bidang/${editAnggota.id}`, fd)
        flash('Anggota berhasil diperbarui.')
      } else {
        await api.post('/admin/anggota-bidang', fd)
        flash('Anggota berhasil ditambahkan.')
      }

      setAnggotaFormOpen(false)
      setEditAnggota(null)
      setAnggotaForm({ nama: '', jabatan: '' })
      anggotaFoto.clear()
      clearAnggotaFieldErrors()
      loadAnggota(expandedId)
      loadData()
    } catch (err) {
      const axiosErr = err as { response?: { data?: { errors?: Record<string, string[]> } } }
      if (axiosErr.response?.data?.errors) setAnggotaFieldErrors(axiosErr.response.data.errors)
      setErrorMsg(getApiError(err, 'Gagal menyimpan anggota.'))
      setTimeout(() => setErrorMsg(''), 8000)
    }
    finally { setSavingAnggota(false) }
  }

  const deleteAnggota = async (id: number) => {
    if (!confirm('Hapus anggota ini?')) return
    try { await api.delete(`/admin/anggota-bidang/${id}`); flash('Anggota berhasil dihapus.'); loadAnggota(expandedId!) }
    catch (err) { flash(getApiError(err, 'Gagal menghapus anggota.')) }
  }

  if (loading) return <AppLayout><div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between page-header">
          <div>
            <h1>Bidang Pelayanan</h1>
            <p>Kelola bidang-bidang pelayanan gereja &bull; {items.length} bidang</p>
          </div>
          <button onClick={formOpen && !editing ? () => { setFormOpen(false); setEditing(null) } : openCreate} className="btn-admin btn-admin-primary">
            {formOpen && !editing ? 'Batal' : '+ Tambah Bidang'}
          </button>
        </div>

        {successMsg && <div className="p-3 rounded-xl bg-gold-50 border border-gold-200 text-gold-700 text-sm">{successMsg}</div>}
        {errorMsg && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{errorMsg}</div>}

        {formOpen && (
          <div className="glass p-6">
            <h2 className="font-display font-bold text-ink-950 text-lg mb-5">{editing ? 'Edit Bidang' : 'Tambah Bidang Baru'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Nama Bidang *</label>
                  <input type="text" value={form.nama} onChange={e => set('nama', e.target.value)} required placeholder="Media / Diakonia" className={`input-admin ${fieldErr('nama') ? '!border-red-400' : ''}`} />
                  {fieldErr('nama') && <p className="text-red-600 text-xs mt-1.5">{fieldErr('nama')}</p>}
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Ketua *</label>
                  <input type="text" value={form.ketua} onChange={e => set('ketua', e.target.value)} required placeholder="Nama ketua bidang" className={`input-admin ${fieldErr('ketua') ? '!border-red-400' : ''}`} />
                  {fieldErr('ketua') && <p className="text-red-600 text-xs mt-1.5">{fieldErr('ketua')}</p>}
                </div>
              </div>
              <UploadField label="Foto Bidang" upload={foto} existingUrl={editing?.foto} spec={IMAGE_SPECS.bidang} saving={saving} />
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Deskripsi</label>
                <textarea value={form.deskripsi} onChange={e => set('deskripsi', e.target.value)} rows={3} placeholder="Deskripsi bidang..." className="input-admin" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Ikon (Emoji)</label>
                  <input type="text" value={form.icon} onChange={e => set('icon', e.target.value)} placeholder="📡" maxLength={2} className="input-admin" />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Warna</label>
                  <input type="text" value={form.warna} onChange={e => set('warna', e.target.value)} placeholder="#CA9118" className="input-admin" />
                </div>
                <div>
                  <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Urutan</label>
                  <input type="number" value={form.urutan} onChange={e => set('urutan', parseInt(e.target.value) || 0)} min={0} className="input-admin" />
                </div>
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">Status</label>
                <select value={form.status} onChange={e => set('status', e.target.value)} className={`input-admin ${fieldErr('status') ? '!border-red-400' : ''}`}>
                  <option value="publish">Published</option>
                  <option value="draft">Draft</option>
                </select>
                {fieldErr('status') && <p className="text-red-600 text-xs mt-1.5">{fieldErr('status')}</p>}
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }} className="btn-admin btn-admin-ghost flex-1">Batal</button>
                <button type="submit" disabled={saving} className="btn-admin btn-admin-primary flex-1 disabled:opacity-60">
                  {saving ? 'Mengunggah...' : (editing ? 'Perbarui Bidang' : 'Simpan Bidang')}
                </button>
              </div>
            </form>
          </div>
        )}

        {items.length === 0 ? (
          <div className="glass p-8 text-center"><p className="text-4xl mb-3">📋</p><p className="text-ink-500 font-medium">Belum ada bidang pelayanan.</p></div>
        ) : (
          <div className="space-y-4">
            {items.map(item => (
              <div key={item.id} className="glass overflow-hidden">
                <div className="p-5 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gold-50 overflow-hidden shrink-0 flex items-center justify-center">
                    {item.foto ? (
                      <img src={item.foto} alt={item.nama} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl">{item.icon || '📋'}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="font-display font-bold text-ink-950 text-lg">{item.nama}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${item.status === 'publish' ? 'badge-publish' : 'badge-draft'}`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="text-ink-500 text-sm">Ketua: <span className="font-semibold text-ink-700">{item.ketua}</span></p>
                    {item.deskripsi && <p className="text-ink-400 text-xs mt-1 line-clamp-1">{item.deskripsi}</p>}
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button onClick={() => toggleAnggota(item.id)} className="btn-admin btn-admin-ghost btn-admin-sm">
                      Anggota ({item.anggota?.length || 0})
                    </button>
                    <button onClick={() => openEdit(item)} className="btn-admin btn-admin-ghost btn-admin-sm">Edit</button>
                    <button onClick={() => handleDelete(item.id)} className="btn-admin btn-admin-danger btn-admin-sm">Hapus</button>
                  </div>
                </div>

                {/* Anggota panel */}
                {expandedId === item.id && (
                  <div className="border-t border-ivory-200/60 p-5 bg-ivory-50/50">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-display font-bold text-ink-950 text-sm">Anggota Bidang</h4>
                      <button onClick={openAnggotaCreate} className="btn-admin btn-admin-primary btn-admin-sm">+ Anggota</button>
                    </div>

                    {anggotaFormOpen && (
                      <div className="mb-4 p-4 rounded-xl bg-white border border-ivory-200 space-y-3">
                        <input type="text" value={anggotaForm.nama} onChange={e => setAnggota('nama', e.target.value)}
                          placeholder="Nama anggota" className={`input-admin text-sm ${anggotaFieldErr('nama') ? '!border-red-400' : ''}`} />
                        {anggotaFieldErr('nama') && <p className="text-red-600 text-xs mt-1">{anggotaFieldErr('nama')}</p>}
                        <input type="text" value={anggotaForm.jabatan} onChange={e => setAnggota('jabatan', e.target.value)}
                          placeholder="Jabatan (opsional)" className={`input-admin text-sm ${anggotaFieldErr('jabatan') ? '!border-red-400' : ''}`} />
                        {anggotaFieldErr('jabatan') && <p className="text-red-600 text-xs mt-1">{anggotaFieldErr('jabatan')}</p>}
                        <UploadField
                          label="Foto Anggota (opsional)"
                          upload={anggotaFoto}
                          existingUrl={editAnggota?.foto}
                          spec={IMAGE_SPECS.anggotaBidang}
                          saving={savingAnggota}
                        />
                        {anggotaFieldErr('foto') && <p className="text-red-600 text-xs mt-1">{anggotaFieldErr('foto')}</p>}
                        <div className="flex gap-2">
                          <button onClick={() => { setAnggotaFormOpen(false); setEditAnggota(null); setAnggotaForm({ nama: '', jabatan: '' }); anggotaFoto.clear(); clearAnggotaFieldErrors() }}
                            className="btn-admin btn-admin-ghost btn-admin-sm flex-1">Batal</button>
                          <button onClick={saveAnggota} disabled={savingAnggota} className="btn-admin btn-admin-primary btn-admin-sm flex-1 disabled:opacity-60">
                            {savingAnggota ? 'Menyimpan...' : (editAnggota ? 'Perbarui' : 'Simpan')}
                          </button>
                        </div>
                      </div>
                    )}

                    {anggotaList.length === 0 ? (
                      <p className="text-ink-400 text-xs text-center py-4">Belum ada anggota. Klik "+ Anggota" untuk menambah.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {anggotaList.map(a => (
                          <div key={a.id} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-ivory-200">
                            <div className="w-10 h-10 rounded-xl bg-ivory-100 overflow-hidden shrink-0 flex items-center justify-center">
                              {a.foto ? <img src={a.foto} alt={a.nama} className="w-full h-full object-cover" /> : <span className="text-sm font-bold text-ink-300">{a.nama.charAt(0)}</span>}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-sans text-sm font-semibold text-ink-900 truncate">{a.nama}</p>
                              {a.jabatan && <p className="text-xs text-ink-400 truncate">{a.jabatan}</p>}
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <button onClick={() => openAnggotaEdit(a)} className="text-gold-600 hover:text-gold-700 text-xs font-bold">Edit</button>
                              <button onClick={() => deleteAnggota(a.id)} className="text-red-500 hover:text-red-600 text-xs font-bold">Hapus</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
