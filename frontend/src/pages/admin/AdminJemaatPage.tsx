import { useState, useEffect } from 'react'
import AppLayout from '@/components/AppLayout'
import api from '@/lib/api'

interface UserData { id: number; name: string; email: string; role: string }

export default function AdminJemaatPage() {
  const [items, setItems] = useState<UserData[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get<UserData[]>('/admin/users').then(res => setItems(res.data)).catch(() => setErrorMsg('Gagal memuat data jemaat.')).finally(() => setLoading(false))
  }, [])

  const filtered = items.filter(i => i.name.toLowerCase().includes(search.toLowerCase()) || i.email.toLowerCase().includes(search.toLowerCase()))

  if (loading) return <AppLayout><div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="page-header">
          <h1>Data Jemaat</h1>
          <p>{items.length} jemaat terdaftar</p>
        </div>

        {errorMsg && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{errorMsg}</div>}

        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Cari nama atau email..." className="input-admin max-w-md" />

        <div className="glass overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-8 text-center"><p className="text-4xl mb-3">👥</p><p className="text-ink-500 font-medium">{items.length === 0 ? 'Belum ada jemaat.' : 'Tidak ada hasil pencarian.'}</p></div>
          ) : (
            <table className="table-admin">
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id}>
                    <td className="font-semibold text-ink-900">{item.name}</td>
                    <td className="text-ink-600">{item.email}</td>
                    <td><span className="badge-admin bg-gold-50 text-gold-700 border border-gold-200">{item.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
