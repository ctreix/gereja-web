import { type ReactNode } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

interface NavItem {
  label: string
  to: string
  icon: string
}

const adminNav: NavItem[] = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: '📊' },
  { label: 'Data Jemaat', to: '/admin/jemaat', icon: '👥' },
  { label: 'Berita', to: '/admin/berita', icon: '📰' },
  { label: 'Artikel', to: '/admin/artikel', icon: '📝' },
  { label: 'Renungan', to: '/admin/renungan', icon: '📖' },
  { label: 'Jadwal Ibadah', to: '/admin/jadwal', icon: '📅' },
  { label: 'Komisi', to: '/admin/komisi', icon: '🏛️' },
  { label: 'Galeri', to: '/admin/galeri', icon: '🖼️' },
  { label: 'Laporan Keuangan', to: '/admin/laporan-keuangan', icon: '💰' },
  { label: 'Social Media', to: '/admin/social-media', icon: '🌐' },
]

interface AppLayoutProps {
  children: ReactNode
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const isAdmin = user && ['admin', 'superadmin', 'keuangan', 'audit'].includes(user.role)
  const nav: NavItem[] = isAdmin ? adminNav : []

  // If not admin, don't render the sidebar layout
  if (!isAdmin) {
    return <>{children}</>
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col fixed h-full z-20">
        {/* Logo */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-xl">
              ✝️
            </div>
            <div>
              <p className="font-bold text-white text-sm leading-tight">Portal Gereja</p>
              <p className="text-xs text-slate-500 capitalize">
                {isAdmin ? (user?.role === 'admin' ? 'Administrator' : `Superadmin (${user?.role})`) : 'Jemaat'}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {nav.map(item => {
            const isActive = location.pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* User Info + Actions */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-indigo-500/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-bold text-sm">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>

          {/* Lihat Website — opens landing page */}
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all duration-150 mb-1.5"
          >
            🌐 Lihat Website
          </Link>

          <button
            id="btn-logout"
            onClick={handleLogout}
            className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150"
          >
            🚪 Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 min-h-screen bg-slate-900/50">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
