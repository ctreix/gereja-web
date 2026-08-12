import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { BRAND_SHORT, PUBLIC_SITE_URL } from '@/config/brand'
import ChurchLogo from '@/components/ChurchLogo'
import {
  LayoutDashboard,
  Newspaper,
  CalendarDays,
  CalendarClock,
  Building2,
  Images,
  Wallet,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
  UserCheck,
  LayoutList,
  Info,
  Users,
} from 'lucide-react'

interface NavItem {
  label: string
  to: string
  icon: ReactNode
}

/**
 * Urutan menu admin DISAMAKAN dengan urutan menu landing page
 * (NAV_LINKS di useLandingNavigation.ts) agar admin tidak bingung.
 *
 * Mapping landing → admin:
 *  - Home             → Dashboard
 *  - Tentang Kami     → Pengurus
 *  - Jadwal Gereja    → Jadwal Ibadah, Jadwal Komisi
 *  - Komisi           → Komisi
 *  - Bidang Pelayanan → Bidang
 *  - Berita           → Berita
 *  - Galeri           → Galeri
 *  - Laporan Keuangan → Laporan Keuangan
 *  - Kontak           → Informasi Gereja (kontak & lokasi) — paling bawah,
 *                       mengikuti posisi section Kontak di landing page
 *  - (tanpa padanan)  → Member (diletakkan sebelum Informasi Gereja)
 */
const adminNav: NavItem[] = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: <LayoutDashboard size={17} /> },
  { label: 'Pengurus', to: '/admin/pengurus', icon: <UserCheck size={17} /> },
  { label: 'Jadwal Ibadah', to: '/admin/jadwal', icon: <CalendarDays size={17} /> },
  { label: 'Jadwal Komisi', to: '/admin/jadwal-komisi', icon: <CalendarClock size={17} /> },
  { label: 'Komisi', to: '/admin/komisi', icon: <Building2 size={17} /> },
  { label: 'Bidang', to: '/admin/bidang', icon: <LayoutList size={17} /> },
  { label: 'Berita', to: '/admin/berita', icon: <Newspaper size={17} /> },
  { label: 'Galeri', to: '/admin/galeri', icon: <Images size={17} /> },
  { label: 'Laporan Keuangan', to: '/admin/laporan-keuangan', icon: <Wallet size={17} /> },
  { label: 'Member', to: '/admin/member', icon: <Users size={17} /> },
  { label: 'Informasi Gereja', to: '/admin/informasi-gereja', icon: <Info size={17} /> },
]

interface AppLayoutProps {
  children: ReactNode
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const isAdmin = user?.role === 'admin'

  if (!isAdmin) {
    return <>{children}</>
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const closeSidebar = () => setSidebarOpen(false)

  const initial = user?.name?.charAt(0).toUpperCase() || '?'

  return (
    <div className="flex min-h-screen bg-ivory-100">
      {/* Mobile sidebar toggle */}
      <button
        className="sidebar-toggle"
        onClick={() => setSidebarOpen(prev => !prev)}
        aria-label={sidebarOpen ? 'Tutup menu' : 'Buka menu'}
      >
        {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay fixed inset-0 z-10 bg-ink-950/40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`sidebar-glass w-60 flex flex-col fixed h-full z-20 transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-auto`}
      >
        {/* Logo */}
        <div className="px-5 py-5 border-b border-ivory-200/70">
          <Link
            to="/admin/dashboard"
            className="flex items-center gap-3 group"
            onClick={closeSidebar}
          >
            <ChurchLogo
              withRing
              size={15}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-600 to-gold-700 shadow-[0_4px_12px_rgba(202,145,24,0.25)] group-hover:shadow-[0_4px_16px_rgba(202,145,24,0.35)] transition-shadow duration-300"
            />
            <div className="leading-none">
              <p className="font-display font-bold text-ink-950 text-base leading-none tracking-tight">
                {BRAND_SHORT}
              </p>
              <p className="font-sans text-gold-600 text-[7px] tracking-[0.35em] uppercase font-bold mt-1">
                Administrator
              </p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-2 pr-0 space-y-0.5 overflow-y-auto">
          {adminNav.map(item => {
            const isActive = location.pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                onClick={closeSidebar}
              >
                <span className={`flex-shrink-0 transition-colors duration-200 ${
                  isActive ? 'text-gold-600' : 'text-ink-300'
                }`}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* User Info + Actions */}
        <div className="px-4 py-3 border-t border-ivory-200/70">
          {/* User avatar + role badge */}
          <div className="flex items-center gap-2.5 px-2 mb-2.5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-500 to-gold-700 flex items-center justify-center text-white font-bold text-xs shadow-[0_2px_8px_rgba(202,145,24,0.2)] shrink-0">
              {initial}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-semibold text-ink-950 truncate">{user?.name}</p>
                <span className="role-badge shrink-0">
                  <ShieldCheck size={9} />
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-ink-400 truncate mt-0.5">@{user?.username}</p>
            </div>
          </div>

          <a
            href={PUBLIC_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 w-full px-2.5 py-2 rounded-lg text-xs font-medium text-ink-400 hover:text-gold-700 hover:bg-gold-50 transition-all duration-200"
          >
            <ExternalLink size={13} />
            Lihat Website
          </a>

          <button
            id="btn-logout"
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-2.5 py-2 rounded-lg text-xs font-medium text-ink-400 hover:text-red-600 hover:bg-red-50 transition-all duration-200 mt-0.5"
          >
            <LogOut size={13} />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-h-screen">
        {/* Top Header Bar */}
        <div className="sticky top-0 z-10 bg-ivory-100/90 backdrop-blur-md border-b border-ivory-200/50 px-6 py-3 flex items-center justify-end gap-4">
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="font-sans text-sm font-semibold text-ink-950 leading-tight">{user?.name}</p>
              <p className="font-sans text-[10px] uppercase tracking-wider font-bold text-gold-600">Administrator</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-500 to-gold-700 flex items-center justify-center text-white font-bold text-xs shadow-[0_2px_8px_rgba(202,145,24,0.2)] shrink-0">
              {initial}
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="px-6 py-6 pt-14 lg:pt-6">
          {children}
        </div>
      </main>
    </div>
  )
}
