import { useState, useEffect } from 'react'
import AppLayout from '@/components/AppLayout'
import api from '@/lib/api'

interface UserData {
  id: number
  name: string
  email: string
  role: string
}

export default function AdminJemaatPage() {
  const [items, setItems] = useState<UserData[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get<UserData[]>('/admin/users').then(res => setItems(res.data)).catch(() => setErrorMsg('Gagal memuat data jemaat.')).finally(() => setLoading(false))
  }, [])

  const filtered = items.filter(i => i.name.toLowerCase().includes(search.toLowerCase()) || i.email.toLowerCase().includes(search.toLowerCase()))
  const inputClass = 'w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition'

  if (loading) return <AppLayout><div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div></AppLayout>

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-white">Data Jemaat</h1>
            <p className="text-slate-400 text-sm mt-1">{items.length} jemaat terdaftar</p></div>
        </div>

        {errorMsg && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{errorMsg}</div>}
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="{'\uD83D\uDD0D'}  Cari nama atau email..." className={inputClass + ' max-w-md'} />

        <div className="glass overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center"><p className="text-4xl mb-3">{'\uD83D\uDC65'}</p><p className="text-slate-400 font-medium">{items.length === 0 ? 'Belum ada jemaat.' : 'Tidak ada hasil pencarian.'}</p></div>
          ) : (
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-700/50">
                <th className="text-left px-6 py-4 text-slate-400 font-medium">Nama</th>
                <th className="text-left px-6 py-4 text-slate-400 font-medium">Email</th>
                <th className="text-left px-6 py-4 text-slate-400 font-medium">Role</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(item => (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition">
                    <td className="px-6 py-4"><p className="font-medium text-white">{item.name}</p></td>
                    <td className="px-6 py-4 text-slate-300">{item.email}</td>
                    <td className="px-6 py-4"><span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 capitalize">{item.role}</span></td>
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
