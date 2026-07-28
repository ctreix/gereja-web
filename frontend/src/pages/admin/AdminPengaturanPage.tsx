import { useEffect, useState, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import api, { getApiError } from '@/lib/api'
import { useToast } from '@/components/Toast'
import { useImageUpload } from '@/hooks/useImageUpload'

interface WebsiteSettings {
  nama_gereja: string; logo: string | null; hero_image: string | null; tentang_gereja: string
  alamat: string; google_maps: string; nomor_telepon: string; email: string
  instagram: string; facebook: string; youtube: string; whatsapp: string
  jam_ibadah_sesi1: string; jam_ibadah_sesi2: string; lokasi_ibadah: string
  tahun_berdiri: string; jumlah_jemaat: string; jumlah_komisi: string; deskripsi_singkat: string
}

const defaultSettings: WebsiteSettings = {
  nama_gereja: '', logo: null, hero_image: null, tentang_gereja: '', alamat: '',
  google_maps: '', nomor_telepon: '', email: '', instagram: '', facebook: '',
  youtube: '', whatsapp: '', jam_ibadah_sesi1: '', jam_ibadah_sesi2: '',
  lokasi_ibadah: '', tahun_berdiri: '', jumlah_jemaat: '', jumlah_komisi: '', deskripsi_singkat: '',
}

function Input({ label, value, onChange, type = 'text', placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <div>
      <label className="block font-sans text-sm font-medium text-ink-700 mb-1.5">{label}</label>
      {type === 'textarea' ? (
        <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3} className="input-admin" />
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="input-admin" />
      )}
    </div>
  )
}

export default function AdminPengaturanPage() {
  const toast = useToast()
  const [form, setForm] = useState<WebsiteSettings>(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const logoUpload = useImageUpload()
  const heroUpload = useImageUpload()

  const loadData = async () => {
    try { const res = await api.get<WebsiteSettings>('/admin/pengaturan-website'); setForm(res.data) }
    catch { toast.warning('Gagal memuat data pengaturan.') }
    finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])

  const update = (key: keyof WebsiteSettings, value: string) => setForm(prev => ({ ...prev, [key]: value }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([key, value]) => { if (value !== null) fd.append(key, value) })
      if (logoUpload.file) fd.append('logo', logoUpload.file)
      if (heroUpload.file) fd.append('hero_image', heroUpload.file)
      fd.append('_method', 'POST')
      await api.post('/admin/pengaturan-website', fd)
      toast.success('Pengaturan website berhasil disimpan.')
      logoUpload.clear(); heroUpload.clear(); await loadData()
    } catch (err) { toast.error(getApiError(err, 'Gagal menyimpan pengaturan.')) }
    finally { setSaving(false) }
  }

  if (loading) return <AppLayout><div className="flex items-center justify-center min-h-[50vh]"><div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="page-header">
          <h1>Pengaturan Website</h1>
          <p>Data ini akan ditampilkan di seluruh halaman website publik.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Identitas Gereja */}
          <section className="glass p-6 space-y-5">
            <h2 className="font-display font-bold text-ink-950 text-lg flex items-center gap-2">⛪ Identitas Gereja</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Nama Gereja" value={form.nama_gereja} onChange={v => update('nama_gereja', v)} placeholder="DSCM Batu" />
              <Input label="Tahun Berdiri" value={form.tahun_berdiri} onChange={v => update('tahun_berdiri', v)} placeholder="1998" />
              <Input label="Jumlah Jemaat" value={form.jumlah_jemaat} onChange={v => update('jumlah_jemaat', v)} placeholder="1.000+" />
              <Input label="Jumlah Komisi" value={form.jumlah_komisi} onChange={v => update('jumlah_komisi', v)} placeholder="6" />
            </div>
            <Input label="Deskripsi Singkat" value={form.deskripsi_singkat} onChange={v => update('deskripsi_singkat', v)} type="textarea" placeholder="Deskripsi singkat gereja..." />
            <Input label="Tentang Gereja" value={form.tentang_gereja} onChange={v => update('tentang_gereja', v)} type="textarea" placeholder="Tentang gereja..." />
          </section>

          {/* Logo & Hero */}
          <section className="glass p-6 space-y-5">
            <h2 className="font-display font-bold text-ink-950 text-lg flex items-center gap-2">🖼️ Logo & Hero Image</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-2">Logo Gereja</label>
                {(logoUpload.preview || form.logo) && (
                  <img src={logoUpload.preview || form.logo!} alt="Preview" className="w-24 h-24 object-contain rounded-xl border border-ivory-200 mb-3 bg-white" />
                )}
                <input type="file" accept="image/*" onChange={e => logoUpload.handleFile(e.target.files?.[0])}
                  className="block w-full text-sm text-ink-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-gold-600 file:text-white hover:file:bg-gold-700 transition file:cursor-pointer cursor-pointer" />
                {logoUpload.error && <p className="text-red-600 text-xs mt-1">{logoUpload.error}</p>}
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-ink-700 mb-2">Hero Image</label>
                {(heroUpload.preview || form.hero_image) && (
                  <img src={heroUpload.preview || form.hero_image!} alt="Preview" className="w-full h-28 object-cover rounded-xl border border-ivory-200 mb-3 bg-white" />
                )}
                <input type="file" accept="image/*" onChange={e => heroUpload.handleFile(e.target.files?.[0])}
                  className="block w-full text-sm text-ink-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-gold-600 file:text-white hover:file:bg-gold-700 transition file:cursor-pointer cursor-pointer" />
                {heroUpload.error && <p className="text-red-600 text-xs mt-1">{heroUpload.error}</p>}
              </div>
            </div>
          </section>

          {/* Informasi Ibadah */}
          <section className="glass p-6 space-y-5">
            <h2 className="font-display font-bold text-ink-950 text-lg flex items-center gap-2">📅 Informasi Ibadah</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Jam Ibadah Sesi 1" value={form.jam_ibadah_sesi1} onChange={v => update('jam_ibadah_sesi1', v)} placeholder="08.00 WIB" />
              <Input label="Jam Ibadah Sesi 2" value={form.jam_ibadah_sesi2} onChange={v => update('jam_ibadah_sesi2', v)} placeholder="17.00 WIB" />
              <Input label="Lokasi Ibadah" value={form.lokasi_ibadah} onChange={v => update('lokasi_ibadah', v)} placeholder="Sanctuary Utama" />
            </div>
          </section>

          {/* Kontak */}
          <section className="glass p-6 space-y-5">
            <h2 className="font-display font-bold text-ink-950 text-lg flex items-center gap-2">📞 Kontak & Media Sosial</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Alamat" value={form.alamat} onChange={v => update('alamat', v)} />
              <Input label="Google Maps URL" value={form.google_maps} onChange={v => update('google_maps', v)} placeholder="https://maps.google.com/..." />
              <Input label="Nomor Telepon" value={form.nomor_telepon} onChange={v => update('nomor_telepon', v)} placeholder="+62 812-3456-7890" />
              <Input label="Email" value={form.email} onChange={v => update('email', v)} type="email" placeholder="info@gereja.org" />
              <Input label="Instagram" value={form.instagram} onChange={v => update('instagram', v)} placeholder="https://instagram.com/..." />
              <Input label="Facebook" value={form.facebook} onChange={v => update('facebook', v)} placeholder="https://facebook.com/..." />
              <Input label="YouTube" value={form.youtube} onChange={v => update('youtube', v)} placeholder="https://youtube.com/..." />
              <Input label="WhatsApp" value={form.whatsapp} onChange={v => update('whatsapp', v)} placeholder="https://wa.me/..." />
            </div>
          </section>

          <div className="flex justify-end gap-3 pb-12">
            <button type="submit" disabled={saving}
              className="btn-admin btn-admin-primary disabled:opacity-60">
              {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  )
}
