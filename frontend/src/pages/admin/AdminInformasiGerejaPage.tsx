import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Phone, MapPin, Globe } from 'lucide-react'
import AppLayout from '@/components/AppLayout'
import InputField from '@/components/InputField'
import api, { getApiError } from '@/lib/api'
import { useToast } from '@/components/Toast'
import { INFOGEREJA_UPDATED_EVENT } from '@/contexts/InformasiGerejaContext'
import type { InformasiGereja } from '@/types'
import SocialIcon from '@/components/SocialIcon'
import { SOSMED } from '@/lib/sosmed'

const defaultForm: InformasiGereja = {
  alamat: '', google_maps: '', nomor_telepon: '', email: '',
  instagram: '', facebook: '', youtube: '', tiktok: '', whatsapp: '',
  tampil_instagram: true, tampil_facebook: true, tampil_youtube: true, tampil_tiktok: true,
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
        tiktok: data.tiktok ?? '',
        whatsapp: data.whatsapp ?? '',
        // Saklar tampil: data lama (sebelum kolom ada) dianggap tampil
        tampil_instagram: data.tampil_instagram !== false,
        tampil_facebook: data.tampil_facebook !== false,
        tampil_youtube: data.tampil_youtube !== false,
        tampil_tiktok: data.tampil_tiktok !== false,
      })
    }
    catch { warning('Gagal memuat data informasi gereja.') }
    finally { setLoading(false) }
  }, [warning])
  useEffect(() => { void loadData() }, [loadData])

  const update = (key: keyof InformasiGereja, value: string | boolean) => setForm(prev => ({ ...prev, [key]: value }))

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
            <h2 className="font-display font-bold text-ink-950 text-lg flex items-center gap-2"><Phone size={17} className="text-gold-600" /> Kontak</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField id="ig-alamat" label="Alamat" size="md" value={form.alamat} onChange={v => update('alamat', v)} />
              <InputField id="ig-whatsapp" label="WhatsApp" size="md" value={form.whatsapp} onChange={v => update('whatsapp', v)} placeholder="+62 812-3456-7890" />
              <InputField id="ig-email" label="Email" type="email" size="md" value={form.email} onChange={v => update('email', v)} placeholder="info@gerejadscmbatu.org" />
            </div>
            <p className="text-ink-400 text-xs">
              Nomor WhatsApp menjadi kanal kontak utama — klik di website publik akan langsung membuka chat. Bisa juga diisi link wa.me (mis. https://wa.me/6281234567890). Email ditampilkan sebagai link "kirim email" di section Kontak.
            </p>
          </section>

          {/* Lokasi */}
          <section className="glass p-6 space-y-5">
            <h2 className="font-display font-bold text-ink-950 text-lg flex items-center gap-2"><MapPin size={17} className="text-gold-600" /> Lokasi</h2>
            <InputField id="ig-google_maps" label="Google Maps URL" size="md" value={form.google_maps} onChange={v => update('google_maps', v)} placeholder="https://maps.google.com/..." />
            <p className="text-ink-400 text-xs">URL Google Maps (bisa langsung di-embed sebagai peta).</p>
          </section>

          {/* Media Sosial */}
          <section className="glass p-6 space-y-5">
            <h2 className="font-display font-bold text-ink-950 text-lg flex items-center gap-2"><Globe size={17} className="text-gold-600" /> Media Sosial</h2>
            {/* Revisi klien (2026-10-28): TikTok + saklar tampil/sembunyi per platform */}
            <div className="space-y-3">
              {SOSMED.map(s => {
                const tampil = form[s.tampil] !== false
                const link = String(form[s.key] ?? '')
                return (
                  <div key={s.key} className={`rounded-2xl border border-ivory-200 p-4 transition-colors ${tampil ? 'bg-white' : 'bg-ivory-50'}`}>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <span className="inline-flex items-center gap-2 font-sans font-semibold text-ink-900 text-sm">
                        <SocialIcon platform={s.platform} size={16} /> {s.label}
                      </span>
                      <label className="inline-flex items-center gap-2 cursor-pointer select-none text-sm text-ink-700">
                        <input type="checkbox" checked={tampil} onChange={e => update(s.tampil, e.target.checked)}
                          className="w-4 h-4 accent-gold-600" />
                        Tampilkan di website
                      </label>
                    </div>
                    <InputField id={`ig-${s.key}`} label={`Link ${s.label}`} size="md" value={link} onChange={v => update(s.key, v)} placeholder={s.contoh} />
                    {!tampil && link && (
                      <p className="text-xs text-ink-500 mt-2">Disembunyikan — link tetap tersimpan, ikon tidak muncul di website.</p>
                    )}
                  </div>
                )
              })}
            </div>
            <p className="text-ink-400 text-xs">
              Ikon muncul di bagian Kontak dan footer jika link diisi <strong>dan</strong> "Tampilkan di website" dicentang. Hilangkan centang untuk menyembunyikan akun yang sedang tidak aktif tanpa menghapus link-nya.
            </p>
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
