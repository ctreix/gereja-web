import { useCallback, useEffect, useState, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import api, { getApiError } from '@/lib/api'
import { useToast } from '@/components/Toast'
import { INFOGEREJA_UPDATED_EVENT } from '@/contexts/InformasiGerejaContext'
import type { InformasiGereja } from '@/types'

const defaultForm: InformasiGereja = {
  alamat: '', google_maps: '', nomor_telepon: '', email: '',
  instagram: '', facebook: '', youtube: '', whatsapp: '',
}

function Input({ label, value, onChange, type = 'text', placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <div>
      <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="input-admin" />
    </div>
  )
}

export default function AdminInformasiGerejaPage() {
  const { warning, success, error: toastError } = useToast()
  const [form, setForm] = useState<InformasiGereja>(defaultForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // useCallback + dep [warning] (stabil) → loadData stabil → useEffect tidak berulang
  const loadData = useCallback(async () => {
    try {
      const res = await api.get<InformasiGereja>('/admin/informasi-gereja')
      // Kolom nullable bisa mengembalikan null pada baris baru → normalisasi per-field agar selalu string
      const data = res.data ?? defaultForm
      setForm({
        alamat: data.alamat ?? '',
        google_maps: data.google_maps ?? '',
        nomor_telepon: data.nomor_telepon ?? '',
        email: data.email ?? '',
        instagram: data.instagram ?? '',
        facebook: data.facebook ?? '',
        youtube: data.youtube ?? '',
        whatsapp: data.whatsapp ?? '',
      })
    }
    catch { warning('Gagal memuat data informasi gereja.') }
    finally { setLoading(false) }
  }, [warning])
  useEffect(() => { void loadData() }, [loadData])

  const update = (key: keyof InformasiGereja, value: string) => setForm(prev => ({ ...prev, [key]: value }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/admin/informasi-gereja', form)
      success('Informasi gereja berhasil disimpan.')
      await loadData()
      // Beri tahu context publik (InformasiGerejaProvider) agar data langsung diperbarui
      // tanpa perlu hard reload. Provider mendengarkan event ini dan refetch diam-diam.
      window.dispatchEvent(new CustomEvent(INFOGEREJA_UPDATED_EVENT))
    } catch (err) { toastError(getApiError(err, 'Gagal menyimpan informasi gereja.')) }
    finally { setSaving(false) }
  }

  if (loading) return <AppLayout><div className="flex items-center justify-center min-h-[50vh]"><div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="page-header">
          <h1>Informasi Gereja</h1>
          <p>Kelola kontak, lokasi, dan media sosial yang ditampilkan di website publik.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Kontak */}
          <section className="glass p-6 space-y-5">
            <h2 className="font-display font-bold text-ink-950 text-lg flex items-center gap-2">📞 Kontak</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Alamat" value={form.alamat} onChange={v => update('alamat', v)} />
              <Input label="Nomor Telepon" value={form.nomor_telepon} onChange={v => update('nomor_telepon', v)} placeholder="+62 812-3456-7890" />
              <Input label="Email" value={form.email} onChange={v => update('email', v)} type="email" placeholder="info@gereja.org" />
              <Input label="WhatsApp" value={form.whatsapp} onChange={v => update('whatsapp', v)} placeholder="https://wa.me/..." />
            </div>
          </section>

          {/* Lokasi */}
          <section className="glass p-6 space-y-5">
            <h2 className="font-display font-bold text-ink-950 text-lg flex items-center gap-2">📍 Lokasi</h2>
            <Input label="Google Maps URL" value={form.google_maps} onChange={v => update('google_maps', v)} placeholder="https://maps.google.com/..." />
            <p className="text-ink-400 text-xs">URL Google Maps (bisa langsung di-embed sebagai peta).</p>
          </section>

          {/* Media Sosial */}
          <section className="glass p-6 space-y-5">
            <h2 className="font-display font-bold text-ink-950 text-lg flex items-center gap-2">🌐 Media Sosial</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Instagram" value={form.instagram} onChange={v => update('instagram', v)} placeholder="https://instagram.com/..." />
              <Input label="Facebook" value={form.facebook} onChange={v => update('facebook', v)} placeholder="https://facebook.com/..." />
              <Input label="YouTube" value={form.youtube} onChange={v => update('youtube', v)} placeholder="https://youtube.com/..." />
            </div>
          </section>

          <div className="flex justify-end gap-3 pb-12">
            <button type="submit" disabled={saving} className="btn-admin btn-admin-primary disabled:opacity-60">
              {saving ? 'Menyimpan...' : 'Simpan Informasi'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  )
}
