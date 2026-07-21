import { useState, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import { useLocalStorage } from '@/hooks/useLocalStorage'

// ─── Types ────────────────────────────────────────────────────────────────────

interface HeroBannerConfig {
  badge_text: string
  judul_baris1: string
  judul_aksen: string
  subtitle: string
  cta1_text: string
  cta2_text: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const defaultConfig: HeroBannerConfig = {
  badge_text: 'Selamat Datang',
  judul_baris1: 'Welcome to',
  judul_aksen: 'DSCM Batu',
  subtitle:
    'Mari bergabung bersama keluarga besar kami dalam penyembahan, kasih, dan persekutuan yang menghidupkan.',
  cta1_text: 'Jadwal Ibadah',
  cta2_text: 'Lokasi Kami',
}

const inputClass =
  'w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition'

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminHeroBannerPage() {
  const [config, setConfig] = useLocalStorage<HeroBannerConfig>('dscm_hero_banner', defaultConfig)
  const [form, setForm] = useState<HeroBannerConfig>({ ...config })
  const [saved, setSaved] = useState(false)

  const set = (k: keyof HeroBannerConfig, v: string) =>
    setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setConfig(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const handleReset = () => {
    setForm({ ...defaultConfig })
  }

  return (
    <AppLayout>
      <div className="space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-white">Hero Banner</h1>
          <p className="text-slate-400 text-sm mt-1">
            Konfigurasi teks dan tombol hero section pada landing page
          </p>
        </div>

        {saved && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
            ✓ Konfigurasi hero banner berhasil disimpan.
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="glass p-6 space-y-4">
              <h2 className="text-base font-semibold text-white">Teks Konten</h2>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Badge Text</label>
                <input
                  type="text"
                  value={form.badge_text}
                  onChange={e => set('badge_text', e.target.value)}
                  placeholder="Selamat Datang"
                  className={inputClass}
                />
                <p className="text-xs text-slate-600 mt-1">Teks pada label kecil di atas judul</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Judul Baris Pertama</label>
                <input
                  type="text"
                  value={form.judul_baris1}
                  onChange={e => set('judul_baris1', e.target.value)}
                  placeholder="Welcome to"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Judul Aksen (teks berwarna indigo)
                </label>
                <input
                  type="text"
                  value={form.judul_aksen}
                  onChange={e => set('judul_aksen', e.target.value)}
                  placeholder="DSCM Batu"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Subtitle / Kalimat Ajakan</label>
                <textarea
                  value={form.subtitle}
                  onChange={e => set('subtitle', e.target.value)}
                  rows={3}
                  placeholder="Mari bergabung bersama keluarga besar kami..."
                  className={inputClass}
                  style={{ resize: 'vertical' }}
                />
              </div>
            </div>

            <div className="glass p-6 space-y-4">
              <h2 className="text-base font-semibold text-white">Tombol CTA</h2>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Tombol Utama (CTA 1 — Jadwal)
                </label>
                <input
                  type="text"
                  value={form.cta1_text}
                  onChange={e => set('cta1_text', e.target.value)}
                  placeholder="Jadwal Ibadah"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Tombol Sekunder (CTA 2 — Lokasi)
                </label>
                <input
                  type="text"
                  value={form.cta2_text}
                  onChange={e => set('cta2_text', e.target.value)}
                  placeholder="Lokasi Kami"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-3 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 font-medium transition"
              >
                Reset ke Default
              </button>
              <button
                type="submit"
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition hover:shadow-lg hover:shadow-indigo-500/30"
              >
                Simpan Konfigurasi
              </button>
            </div>
          </form>

          {/* Live Preview */}
          <div className="space-y-4">
            <div className="glass p-6">
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                Preview Tampilan Hero
              </h2>
              <div className="bg-slate-950 rounded-xl p-8 text-center space-y-3 border border-slate-800">
                <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold uppercase tracking-widest">
                  {form.badge_text || 'Badge Text'}
                </span>
                <h3 className="text-2xl font-extrabold text-white leading-tight">
                  {form.judul_baris1 || 'Welcome to'}{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">
                    {form.judul_aksen || 'DSCM Batu'}
                  </span>
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {form.subtitle || 'Subtitle...'}
                </p>
                <div className="flex gap-2 justify-center flex-wrap pt-1">
                  <span className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold">
                    📅 {form.cta1_text || 'CTA 1'}
                  </span>
                  <span className="px-4 py-2 rounded-xl border border-slate-600 text-white text-sm font-bold">
                    📍 {form.cta2_text || 'CTA 2'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
