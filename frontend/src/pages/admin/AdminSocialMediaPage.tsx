import { useState, type FormEvent } from 'react'
import AppLayout from '@/components/AppLayout'
import { useLocalStorage } from '@/hooks/useLocalStorage'

// ─── Types ────────────────────────────────────────────────────────────────────

interface SocialMediaConfig {
  instagram_handle: string
  instagram_url: string
  facebook_handle: string
  facebook_url: string
  youtube_handle: string
  youtube_url: string
  tiktok_handle: string
  tiktok_url: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const defaultConfig: SocialMediaConfig = {
  instagram_handle: '@gerejaadscmbatu',
  instagram_url: 'https://instagram.com/gerejaadscmbatu',
  facebook_handle: 'Gereja DSCM Batu',
  facebook_url: 'https://facebook.com',
  youtube_handle: 'DSCM Batu Official',
  youtube_url: 'https://youtube.com',
  tiktok_handle: '@dscmbatu',
  tiktok_url: 'https://tiktok.com/@dscmbatu',
}

const PLATFORMS = [
  { key: 'instagram', label: 'Instagram', icon: '📷', border: 'border-pink-500/30', bg: 'bg-pink-500/5' },
  { key: 'facebook',  label: 'Facebook',  icon: '🔵', border: 'border-blue-500/30',  bg: 'bg-blue-500/5'  },
  { key: 'youtube',   label: 'YouTube',   icon: '▶️', border: 'border-red-500/30',   bg: 'bg-red-500/5'   },
  { key: 'tiktok',    label: 'TikTok',    icon: '🎵', border: 'border-slate-500/30', bg: 'bg-slate-800/30' },
]

const inputClass =
  'w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition'

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminSocialMediaPage() {
  const [config, setConfig] = useLocalStorage<SocialMediaConfig>('dscm_social_media', defaultConfig)
  const [form, setForm] = useState<SocialMediaConfig>({ ...config })
  const [saved, setSaved] = useState(false)

  const set = (k: keyof SocialMediaConfig, v: string) =>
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
          <h1 className="text-2xl font-bold text-white">Social Media</h1>
          <p className="text-slate-400 text-sm mt-1">
            Konfigurasi tautan media sosial gereja yang tampil di landing page
          </p>
        </div>

        {saved && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
            ✓ Konfigurasi social media berhasil disimpan.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {PLATFORMS.map(p => (
            <div key={p.key} className={`glass p-6 border ${p.border} ${p.bg}`}>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{p.icon}</span>
                <h3 className="font-semibold text-white text-lg">{p.label}</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Handle / Nama Akun</label>
                  <input
                    type="text"
                    value={form[`${p.key}_handle` as keyof SocialMediaConfig]}
                    onChange={e => set(`${p.key}_handle` as keyof SocialMediaConfig, e.target.value)}
                    placeholder="@nama_akun"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">URL Profil</label>
                  <input
                    type="url"
                    value={form[`${p.key}_url` as keyof SocialMediaConfig]}
                    onChange={e => set(`${p.key}_url` as keyof SocialMediaConfig, e.target.value)}
                    placeholder={`https://${p.label.toLowerCase()}.com/...`}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="submit"
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-indigo-500/30"
          >
            Simpan Konfigurasi Social Media
          </button>
        </form>

        {/* Preview */}
        <div className="glass p-6">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Preview Tampilan</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {PLATFORMS.map(p => (
              <div key={p.key} className="p-4 rounded-xl bg-slate-800 border border-slate-700 text-center">
                <span className="text-2xl block mb-1">{p.icon}</span>
                <p className="text-white text-sm font-medium">{p.label}</p>
                <p className="text-slate-500 text-xs mt-0.5 truncate">
                  {form[`${p.key}_handle` as keyof SocialMediaConfig] || '—'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
