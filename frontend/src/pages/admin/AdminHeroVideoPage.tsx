import { useState, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import { useLocalStorage } from '@/hooks/useLocalStorage'

// ─── Types ────────────────────────────────────────────────────────────────────

interface HeroVideoConfig {
  video_url: string
  poster_url: string
  aktif: boolean
  keterangan: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const defaultConfig: HeroVideoConfig = {
  video_url: '',
  poster_url: '',
  aktif: false,
  keterangan: '',
}

const inputClass =
  'w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition'

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminHeroVideoPage() {
  const [config, setConfig] = useLocalStorage<HeroVideoConfig>('dscm_hero_video', defaultConfig)
  const [form, setForm] = useState<HeroVideoConfig>({ ...config })
  const [saved, setSaved] = useState(false)

  const set = (k: keyof HeroVideoConfig, v: string | boolean) =>
    setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setConfig(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <AppLayout>
      <div className="space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-white">Hero Video</h1>
          <p className="text-slate-400 text-sm mt-1">
            Konfigurasi video background untuk hero section landing page
          </p>
        </div>

        {saved && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
            ✓ Konfigurasi video berhasil disimpan.
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="glass p-6 space-y-4">
              {/* Toggle aktif */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800 border border-slate-700">
                <div>
                  <p className="text-white font-medium">Aktifkan Video Background</p>
                  <p className="text-slate-500 text-xs mt-0.5">
                    Jika dimatikan, hero akan menggunakan animasi gradient bawaan
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => set('aktif', !form.aktif)}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                    form.aktif ? 'bg-indigo-600' : 'bg-slate-600'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${
                      form.aktif ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              <div className={form.aktif ? '' : 'opacity-50 pointer-events-none'}>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">URL Video (MP4)</label>
                  <input
                    type="text"
                    value={form.video_url}
                    onChange={e => set('video_url', e.target.value)}
                    placeholder="https://cdn.example.com/hero.mp4"
                    className={inputClass}
                  />
                  <p className="text-xs text-slate-600 mt-1">
                    URL file MP4 (Google Drive publik, CDN, atau server hosting)
                  </p>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">URL Poster / Thumbnail</label>
                  <input
                    type="text"
                    value={form.poster_url}
                    onChange={e => set('poster_url', e.target.value)}
                    placeholder="https://cdn.example.com/poster.jpg"
                    className={inputClass}
                  />
                  <p className="text-xs text-slate-600 mt-1">
                    Gambar yang tampil saat video sedang dimuat (opsional)
                  </p>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Keterangan Video</label>
                  <input
                    type="text"
                    value={form.keterangan}
                    onChange={e => set('keterangan', e.target.value)}
                    placeholder="Video Ibadah Raya DSCM Batu 2026"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-indigo-500/30"
            >
              Simpan Konfigurasi Video
            </button>
          </form>

          {/* Info Panel */}
          <div className="space-y-4">
            <div className="glass p-6">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                Status Saat Ini
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800">
                  <span className={`w-2.5 h-2.5 rounded-full ${config.aktif ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                  <span className="text-white text-sm">
                    Video Background: <strong>{config.aktif ? 'Aktif' : 'Tidak Aktif'}</strong>
                  </span>
                </div>
                {config.video_url && (
                  <div className="p-3 rounded-xl bg-slate-800">
                    <p className="text-xs text-slate-500 mb-1">URL Video Aktif</p>
                    <p className="text-indigo-400 text-xs break-all">{config.video_url}</p>
                  </div>
                )}
                {!config.video_url && (
                  <div className="p-3 rounded-xl bg-slate-800 border border-dashed border-slate-700 text-center">
                    <p className="text-slate-600 text-sm">Belum ada video yang dikonfigurasi</p>
                  </div>
                )}
              </div>
            </div>

            <div className="glass p-6">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Tips Penggunaan Video
              </h3>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-0.5">•</span>
                  Gunakan format <strong className="text-white">MP4 (H.264)</strong> untuk kompatibilitas terbaik
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-0.5">•</span>
                  Resolusi disarankan: <strong className="text-white">1920×1080</strong> atau lebih
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-0.5">•</span>
                  Ukuran file sebaiknya <strong className="text-white">di bawah 10MB</strong> agar tidak lambat
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-0.5">•</span>
                  Video akan diputar otomatis, tanpa suara, dan berulang (loop)
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-0.5">•</span>
                  Jika video tidak tersedia, animasi gradient indigo akan tampil sebagai pengganti
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
