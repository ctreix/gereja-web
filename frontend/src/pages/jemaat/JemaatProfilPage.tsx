import { useState, useEffect, type FormEvent } from 'react'
import PublicLayout from '@/components/PublicLayout'
import api from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'

// ─── Constants ────────────────────────────────────────────────────────────────

const inputClass =
  'w-full px-5 py-4 rounded-2xl bg-slate-800 border border-slate-700 text-white text-lg placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition'

// ─── Component ────────────────────────────────────────────────────────────────

export default function JemaatProfilPage() {
  useEffect(() => {
    document.title = 'Profil Saya - DSCM Batu'
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'Kelola informasi akun jemaat Gereja DSCM Batu. Ubah nama, email, dan lihat data profil Anda.')
  }, [])

  const { user, refreshUser } = useAuth()
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  // Sync form jika user context berubah (contoh: setelah login)
  useEffect(() => {
    if (user) {
      setName(user.name)
      setEmail(user.email)
    }
  }, [user])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSuccess('')
    setError('')
    try {
      await api.patch('/profile', { name: name.trim(), email: email.trim() })
      // Refresh user di AuthContext agar nama di sidebar ikut terupdate
      await refreshUser()
      setSuccess('Profil berhasil diperbarui. Nama Anda sekarang sudah diperbarui.')
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }
      const errData = e?.response?.data
      if (errData?.errors) {
        const firstErr = Object.values(errData.errors)[0]
        setError(firstErr[0])
      } else {
        setError(errData?.message ?? 'Gagal memperbarui profil. Silakan coba lagi.')
      }
    } finally {
      setLoading(false)
    }
  }

  const initial = user?.name.charAt(0).toUpperCase() ?? '?'

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
      <div className="max-w-2xl mx-auto space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white">Profil Saya</h1>
          <p className="text-slate-400 mt-1 text-lg">Kelola informasi akun jemaat Anda</p>
        </div>

        {/* Profile Card */}
        <div className="glass p-8 flex items-center gap-6">
          {/* Avatar besar — ramah lansia */}
          <div className="w-24 h-24 rounded-2xl bg-indigo-500/20 border-2 border-indigo-500/40 flex items-center justify-center text-5xl font-bold text-indigo-300 flex-shrink-0">
            {initial}
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{user?.name}</p>
            <p className="text-slate-400 text-lg mt-0.5">{user?.email}</p>
            <span className="inline-block mt-3 px-4 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-sm font-semibold capitalize">
              {user?.role === 'anggota' ? '🙏 Jemaat' : `⚙️ ${user?.role}`}
            </span>
          </div>
        </div>

        {/* Edit Form */}
        <div className="glass p-8">
          <h2 className="text-xl font-bold text-white mb-6">✏️ Ubah Informasi Profil</h2>

          {/* Success Message */}
          {success && (
            <div className="mb-5 p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3">
              <span className="text-2xl flex-shrink-0">✅</span>
              <p className="text-emerald-400 text-base font-medium">{success}</p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-5 p-5 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-start gap-3">
              <span className="text-2xl flex-shrink-0">⚠️</span>
              <p className="text-red-400 text-base font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nama */}
            <div>
              <label htmlFor="profil-nama" className="block text-base font-semibold text-slate-300 mb-2">
                Nama Lengkap
              </label>
              <input
                id="profil-nama"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                minLength={2}
                placeholder="Masukkan nama lengkap Anda"
                className={inputClass}
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="profil-email" className="block text-base font-semibold text-slate-300 mb-2">
                Alamat Email
              </label>
              <input
                id="profil-email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="Masukkan alamat email Anda"
                className={inputClass}
              />
            </div>

            {/* Role — readonly */}
            <div>
              <label className="block text-base font-semibold text-slate-300 mb-2">
                Peran (Tidak Dapat Diubah)
              </label>
              <input
                type="text"
                value={user?.role === 'anggota' ? 'Jemaat' : user?.role ?? ''}
                disabled
                className={inputClass + ' opacity-40 cursor-not-allowed select-none'}
              />
            </div>

            {/* Submit — besar dan jelas */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xl rounded-2xl transition-all hover:shadow-lg hover:shadow-indigo-500/30 active:scale-95"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-3">
                  <span className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Menyimpan...
                </span>
              ) : (
                '💾 Simpan Perubahan'
              )}
            </button>
          </form>
        </div>

        {/* Info Note */}
        <div className="glass p-6 border-l-4 border-amber-500/50 bg-amber-500/5">
          <p className="text-amber-400 font-bold text-base mb-2">📌 Informasi Penting</p>
          <ul className="space-y-2 text-slate-400 text-base">
            <li>• Perubahan nama dan email akan langsung tersimpan setelah Anda klik "Simpan Perubahan".</li>
            <li>• Kata sandi tidak dapat diubah sendiri — hubungi administrator gereja untuk bantuan kata sandi.</li>
            <li>• Jika mengubah email, pastikan email baru masih dapat Anda akses.</li>
          </ul>
        </div>
      </div>
          </div>
    </PublicLayout>
  )
}

