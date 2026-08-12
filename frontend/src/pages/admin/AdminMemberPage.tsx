import { useEffect, useState, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Users, UserPlus, KeyRound, Trash2, ShieldCheck, User as UserIcon, AtSign, Lock,
  AlertTriangle, X, ChevronRight,
} from 'lucide-react'
import AppLayout from '@/components/AppLayout'
import InputField from '@/components/InputField'
import api, { getApiError } from '@/lib/api'
import { useToast } from '@/components/Toast'
import type { User } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const emptyForm = { name: '', username: '', password: '' }

/** Format tanggal Indonesia singkat (mis. "10 Agu 2026"). */
const formatTanggal = (value?: string) => {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

function RoleBadge({ role }: { role: User['role'] }) {
  if (role === 'admin') {
    return (
      <span className="badge-admin text-[10px] bg-gold-50 text-gold-700 border-gold-200 inline-flex items-center gap-1">
        <ShieldCheck size={10} /> Admin
      </span>
    )
  }
  return (
    <span className="badge-admin text-[10px] bg-indigo-50 text-indigo-700 border-indigo-200 inline-flex items-center gap-1">
      Member
    </span>
  )
}

interface DeleteTarget {
  id: number
  name: string
  username: string
}

export default function AdminMemberPage() {
  const toast = useToast()

  const [items, setItems] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Form tambah member
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)

  // Modal hapus & reset
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [resetTarget, setResetTarget] = useState<User | null>(null)
  const [resetPassword, setResetPassword] = useState('')
  const [showResetPassword, setShowResetPassword] = useState(false)
  const [resetError, setResetError] = useState('')
  const [resetting, setResetting] = useState(false)

  const loadData = async () => {
    try {
      const res = await api.get<User[]>('/admin/users')
      setItems(res.data)
      setError('')
      return res.data
    } catch {
      setError('Gagal memuat data member.')
      return []
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const fieldErr = (key: string) => fieldErrors[key]?.[0]

  const openCreate = () => {
    setForm(emptyForm)
    setFieldErrors({})
    setShowPassword(false)
    setFormOpen(true)
  }

  const closeCreate = () => {
    setFormOpen(false)
    setForm(emptyForm)
    setFieldErrors({})
    setShowPassword(false)
  }

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFieldErrors({})
    try {
      const res = await api.post<{ message: string }>('/admin/users', {
        name: form.name,
        username: form.username,
        password: form.password,
      })
      toast.success(res.data.message || 'Member berhasil ditambahkan.')
      await loadData()
      closeCreate()
    } catch (err) {
      // Tampilkan error validasi per-field dari server (mis. username duplikat)
      const axiosErr = err as { response?: { data?: { errors?: Record<string, string[]> } } }
      if (axiosErr.response?.data?.errors) setFieldErrors(axiosErr.response.data.errors)
      toast.error(getApiError(err, 'Gagal menambahkan member.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await api.delete<{ message: string }>(`/admin/users/${deleteTarget.id}`)
      toast.success(res.data.message || 'Member berhasil dihapus.')
      await loadData()
      setDeleteTarget(null)
    } catch (err) {
      toast.error(getApiError(err, 'Gagal menghapus member.'))
    } finally {
      setDeleting(false)
    }
  }

  const openReset = (user: User) => {
    setResetTarget(user)
    setResetPassword('')
    setResetError('')
    setShowResetPassword(false)
  }

  const handleReset = async (e: FormEvent) => {
    e.preventDefault()
    if (!resetTarget) return
    if (resetPassword.length < 8) {
      setResetError('Password minimal 8 karakter.')
      return
    }
    setResetting(true)
    setResetError('')
    try {
      const res = await api.put<{ message: string }>(`/admin/users/${resetTarget.id}/password`, {
        password: resetPassword,
      })
      toast.success(res.data.message || 'Password member berhasil direset.')
      setResetTarget(null)
    } catch (err) {
      setResetError(getApiError(err, 'Gagal mereset password.'))
    } finally {
      setResetting(false)
    }
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* ── Breadcrumb ─────────────────────────────────────── */}
        <motion.nav
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease }}
          className="flex items-center gap-2 font-sans text-xs text-ink-400"
        >
          <span>Admin</span>
          <ChevronRight size={12} />
          <span className="text-ink-700 font-medium">Member</span>
        </motion.nav>

        {/* ── Header ─────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
          className="bg-white border border-ivory-200 rounded-2xl p-6 relative overflow-hidden"
        >
          <div className="absolute -top-16 -right-16 w-40 h-40 bg-gold-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="icon-gold icon-gold-lg bg-gold-50 text-gold-600 shrink-0">
                <Users size={22} />
              </div>
              <div>
                <h1 className="font-display font-bold text-ink-950 text-2xl sm:text-3xl">Manajemen Member</h1>
                <p className="font-sans text-ink-400 text-sm mt-1.5">
                  Kelola akun jemaat yang dapat mengakses Laporan Keuangan &bull; {items.length} akun
                </p>
              </div>
            </div>
            <button onClick={formOpen ? closeCreate : openCreate} className="btn-admin btn-admin-primary self-start sm:self-auto">
              {formOpen ? 'Batal' : (
                <span className="flex items-center gap-2">
                  <UserPlus size={15} /> Tambah Member
                </span>
              )}
            </button>
          </div>
        </motion.div>

        {/* ── Form Tambah Member ─────────────────────────────── */}
        <AnimatePresence>
          {formOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.3, ease }}
              className="glass p-6"
            >
              <h2 className="font-display font-bold text-ink-950 text-lg mb-1">Tambah Member Baru</h2>
              <p className="font-sans text-ink-400 text-xs mb-5">
                Member dapat langsung login ke halaman Laporan Keuangan memakai username & password ini.
              </p>
              <form onSubmit={handleCreate} className="space-y-4 max-w-2xl">
                <InputField
                  id="member-name"
                  label="Nama Lengkap"
                  value={form.name}
                  onChange={v => setForm(f => ({ ...f, name: v }))}
                  required
                  placeholder="mis. Budi Santoso"
                  icon={<UserIcon size={17} />}
                  error={fieldErr('name')}
                  disabled={saving}
                  autoComplete="off"
                />
                <div>
                  <InputField
                    id="member-username"
                    label="Username"
                    value={form.username}
                    onChange={v => setForm(f => ({ ...f, username: v }))}
                    required
                    placeholder="mis. budi.santoso"
                    icon={<AtSign size={17} />}
                    error={fieldErr('username')}
                    disabled={saving}
                    autoComplete="off"
                  />
                  <p className="font-sans text-[11px] text-ink-400 mt-1.5">
                    Dipakai untuk login Laporan Keuangan. Huruf kecil, angka, titik, garis bawah (_), atau tanda hubung (-).
                  </p>
                </div>
                <InputField
                  id="member-password"
                  label="Password"
                  type="password"
                  value={form.password}
                  onChange={v => setForm(f => ({ ...f, password: v }))}
                  required
                  placeholder="Minimal 8 karakter"
                  icon={<Lock size={17} />}
                  error={fieldErr('password')}
                  disabled={saving}
                  autoComplete="new-password"
                  showPasswordToggle
                  showPassword={showPassword}
                  onTogglePassword={() => setShowPassword(s => !s)}
                />
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={closeCreate} className="btn-admin btn-admin-ghost flex-1 sm:flex-none sm:px-8">
                    Batal
                  </button>
                  <button type="submit" disabled={saving} className="btn-admin btn-admin-primary flex-1 sm:flex-none sm:px-8 disabled:opacity-60">
                    {saving ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Menyimpan...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <UserPlus size={15} /> Tambah Member
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Error / Loading ────────────────────────────────── */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 font-sans text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="glass p-8 text-center">
            <Users size={40} className="mx-auto mb-3 text-ink-300" />
            <p className="text-ink-500 font-medium">Belum ada akun. Klik "Tambah Member" untuk membuat akun pertama.</p>
          </div>
        ) : (
          /* ── Tabel Member ──────────────────────────────────── */
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease }}
            className="bg-white border border-ivory-200 rounded-2xl overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-ivory-50/70 border-b border-ivory-200">
                    <th className="px-5 py-3.5 font-sans text-[11px] uppercase tracking-[0.08em] text-ink-400 font-semibold">Nama Lengkap</th>
                    <th className="px-5 py-3.5 font-sans text-[11px] uppercase tracking-[0.08em] text-ink-400 font-semibold">Username</th>
                    <th className="px-5 py-3.5 font-sans text-[11px] uppercase tracking-[0.08em] text-ink-400 font-semibold">Peran</th>
                    <th className="px-5 py-3.5 font-sans text-[11px] uppercase tracking-[0.08em] text-ink-400 font-semibold">Dibuat</th>
                    <th className="px-5 py-3.5 font-sans text-[11px] uppercase tracking-[0.08em] text-ink-400 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(item => (
                    <tr key={item.id} className="border-b border-ivory-100 last:border-0 hover:bg-ivory-50/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-500 to-gold-700 flex items-center justify-center text-white font-bold text-xs shrink-0">
                            {item.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-sans text-sm font-medium text-ink-900">{item.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-mono text-[13px] text-ink-700">{item.username}</span>
                      </td>
                      <td className="px-5 py-4">
                        <RoleBadge role={item.role} />
                      </td>
                      <td className="px-5 py-4 font-sans text-sm text-ink-400">
                        {formatTanggal(item.created_at)}
                      </td>
                      <td className="px-5 py-4">
                        {item.role === 'admin' ? (
                          <span className="flex items-center justify-end gap-1.5 font-sans text-[11px] text-ink-300" title="Akun administrator tidak dapat dikelola di sini">
                            <ShieldCheck size={12} /> Dilindungi
                          </span>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openReset(item)}
                              className="btn-admin btn-admin-ghost btn-admin-sm"
                              title="Reset password member"
                            >
                              <span className="flex items-center gap-1.5">
                                <KeyRound size={12} /> Reset Password
                              </span>
                            </button>
                            <button
                              onClick={() => setDeleteTarget({ id: item.id, name: item.name, username: item.username || item.name })}
                              className="btn-admin btn-admin-danger btn-admin-sm"
                              title="Hapus akun member"
                            >
                              <span className="flex items-center gap-1.5">
                                <Trash2 size={12} /> Hapus
                              </span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>

      {/* ── Modal Konfirmasi Hapus ───────────────────────────── */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-ink-950/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => !deleting && setDeleteTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25, ease }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6"
            >
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <AlertTriangle size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-ink-950 text-lg">Hapus akun ini?</h3>
                  <p className="font-sans text-sm text-ink-500 leading-relaxed mt-1.5">
                    Anda yakin ingin menghapus akun dengan username{' '}
                    <span className="font-mono font-semibold text-ink-900">@{deleteTarget.username}</span>?
                    <br />
                    Akun ini tidak akan dapat digunakan lagi untuk mengakses laporan keuangan.
                  </p>
                </div>
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="text-ink-300 hover:text-ink-600 transition-colors shrink-0"
                  aria-label="Tutup"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                  className="btn-admin btn-admin-ghost flex-1"
                >
                  Batal
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="btn-admin btn-admin-danger flex-1 disabled:opacity-60"
                >
                  {deleting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Menghapus...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <Trash2 size={14} /> Hapus
                    </span>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Modal Reset Password ─────────────────────────────── */}
      <AnimatePresence>
        {resetTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-ink-950/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => !resetting && setResetTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25, ease }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6"
            >
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-gold-50 text-gold-600 flex items-center justify-center shrink-0">
                  <KeyRound size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-ink-950 text-lg">Reset Password</h3>
                  <p className="font-sans text-sm text-ink-500 mt-1.5">
                    Tetapkan password baru untuk{' '}
                    <span className="font-medium text-ink-900">{resetTarget.name}</span>{' '}
                    (<span className="font-mono">@{resetTarget.username}</span>).
                  </p>
                </div>
                <button
                  onClick={() => setResetTarget(null)}
                  className="text-ink-300 hover:text-ink-600 transition-colors shrink-0"
                  aria-label="Tutup"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleReset} className="mt-5">
                <InputField
                  id="reset-password"
                  label="Password Baru"
                  type="password"
                  value={resetPassword}
                  onChange={v => { setResetPassword(v); setResetError('') }}
                  required
                  autoFocus
                  placeholder="Minimal 8 karakter"
                  icon={<Lock size={17} />}
                  error={resetError || undefined}
                  disabled={resetting}
                  autoComplete="new-password"
                  showPasswordToggle
                  showPassword={showResetPassword}
                  onTogglePassword={() => setShowResetPassword(s => !s)}
                />
                <p className="font-sans text-[11px] text-ink-400 mt-2 flex items-start gap-1.5">
                  <ShieldCheck size={12} className="shrink-0 mt-0.5" />
                  Semua sesi login yang sedang aktif akan berakhir. Member harus login ulang dengan password baru.
                </p>
                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setResetTarget(null)}
                    disabled={resetting}
                    className="btn-admin btn-admin-ghost flex-1"
                  >
                    Batal
                  </button>
                  <button type="submit" disabled={resetting} className="btn-admin btn-admin-primary flex-1 disabled:opacity-60">
                    {resetting ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Menyimpan...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <KeyRound size={14} /> Simpan Password
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppLayout>
  )
}
