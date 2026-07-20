import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)
    try {
      await register(name, email, password, passwordConfirmation)
      navigate('/jemaat/dashboard')
    } catch (err: any) {
      const apiErrors = err.response?.data?.errors ?? {}
      const flat: Record<string, string> = {}
      Object.entries(apiErrors).forEach(([key, val]) => {
        flat[key] = (val as string[])[0]
      })
      if (Object.keys(flat).length === 0) {
        flat.general = err.response?.data?.message ?? 'Terjadi kesalahan saat registrasi.'
      }
      setErrors(flat)
    } finally {
      setLoading(false)
    }
  }

  const fieldError = (field: string) =>
    errors[field] ? (
      <p className="text-red-400 text-xs mt-1">{errors[field]}</p>
    ) : null

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
      <div className="absolute top-20 right-20 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="glass w-full max-w-md p-8 relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 mb-4">
            <span className="text-3xl">✝️</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Daftar Anggota</h1>
          <p className="text-slate-400 text-sm mt-1">Buat akun jemaat baru</p>
        </div>

        {errors.general && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1.5">Nama Lengkap</label>
            <input
              id="name" type="text" value={name} onChange={e => setName(e.target.value)} required
              placeholder="Budi Santoso"
              className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
            {fieldError('name')}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
            <input
              id="reg-email" type="email" value={email} onChange={e => setEmail(e.target.value)} required
              placeholder="nama@gereja.com"
              className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
            {fieldError('email')}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
            <input
              id="reg-password" type="password" value={password} onChange={e => setPassword(e.target.value)} required
              placeholder="Min. 8 karakter"
              className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
            {fieldError('password')}
          </div>

          <div>
            <label htmlFor="password-confirm" className="block text-sm font-medium text-slate-300 mb-1.5">Konfirmasi Password</label>
            <input
              id="password-confirm" type="password" value={passwordConfirmation} onChange={e => setPasswordConfirmation(e.target.value)} required
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
          </div>

          <button
            id="btn-register" type="submit" disabled={loading}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/30 mt-2"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Mendaftarkan...
              </span>
            ) : 'Daftar Sekarang'}
          </button>
        </form>

        <p className="text-center text-slate-500 text-sm mt-6">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  )
}
