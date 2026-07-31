import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { AuthProvider } from '@/contexts/AuthContext'
import { ToastProvider } from '@/components/Toast'
import ErrorBoundary from '@/components/ErrorBoundary'
import ProtectedRoute from '@/components/ProtectedRoute'
import FinanceGuard from '@/components/FinanceGuard'
import ScrollToTop from '@/components/ScrollToTop'
import PublicLayout from '@/components/PublicLayout'
import AppLayout from '@/components/AppLayout'
import { isAdminDomain, getAdminUrl } from '@/config/domain'

// ─── Public Pages ─────────────────────────────────────────────────────────
import WelcomePage from '@/pages/public/WelcomePage'
import FinanceReportPage from '@/pages/public/FinanceReportPage'
import KomisiPage from '@/pages/public/KomisiPage'
import KomisiDetailPage from '@/pages/public/KomisiDetailPage'
import BidangPage from '@/pages/public/BidangPage'
import BidangDetailPage from '@/pages/public/BidangDetailPage'
import BeritaDetailPage from '@/pages/public/BeritaDetailPage'
import GaleriDetailPage from '@/pages/public/GaleriDetailPage'
import JadwalDetailPage from '@/pages/public/JadwalDetailPage'
import StrukturOrganisasiPage from '@/pages/public/StrukturOrganisasiPage'

// ─── Auth Pages ────────────────────────────────────────────────────────────
import LoginPage from '@/pages/auth/LoginPage'

// ─── Admin Pages (lazy-loaded — hanya di-load saat di subdomain admin) ───
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'))
const AdminPengaturanPage = lazy(() => import('@/pages/admin/AdminPengaturanPage'))
const AdminJadwalPage = lazy(() => import('@/pages/admin/AdminJadwalPage'))
const AdminJadwalCreatePage = lazy(() => import('@/pages/admin/AdminJadwalCreatePage'))
const AdminJadwalEditPage = lazy(() => import('@/pages/admin/AdminJadwalEditPage'))
const AdminBeritaPage = lazy(() => import('@/pages/admin/AdminBeritaPage'))
const AdminKomisiPage = lazy(() => import('@/pages/admin/AdminKomisiPage'))
const AdminPengurusPage = lazy(() => import('@/pages/admin/AdminPengurusPage'))
const AdminBidangPage = lazy(() => import('@/pages/admin/AdminBidangPage'))
const AdminGaleriPage = lazy(() => import('@/pages/admin/AdminGaleriPage'))
const AdminLaporanKeuanganPage = lazy(() => import('@/pages/admin/AdminLaporanKeuanganPage'))

// ─── Public Pages (fully public, no auth required) ────────────────────────────
import JadwalPage from '@/pages/jemaat/JemaatJadwalPage'
import BeritaPage from '@/pages/jemaat/JemaatBeritaPage'
import GaleriPage from '@/pages/jemaat/JemaatGaleriPage'

// ─── 404 Page ──────────────────────────────────────────────────────────────

function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="flex items-center justify-center min-h-[70vh] px-6">
        <div className="text-center max-w-md">
          <div className="text-8xl mb-6">🔍</div>
          <h1 className="font-display font-bold text-ink-950 text-6xl mb-3">404</h1>
          <h2 className="font-display font-semibold text-ink-950 text-2xl mb-2">Halaman Tidak Ditemukan</h2>
          <p className="text-ink-400 text-base mb-8 leading-relaxed font-sans">
            Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan.
            Periksa kembali URL atau kembali ke halaman utama.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/"
              className="btn-admin btn-admin-primary"
            >
              ← Kembali ke Beranda
            </Link>
            <button
              onClick={() => window.history.back()}
              className="btn-admin btn-admin-ghost"
            >
              Kembali ke Halaman Sebelumnya
            </button>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}

// ─── Admin 404 (dengan AppLayout sidebar) ───────────────────────────────────

function AdminNotFoundPage() {
  return (
    <AppLayout>
      <div className="flex items-center justify-center min-h-[70vh] px-6">
        <div className="text-center max-w-md">
          <div className="text-8xl mb-6">🔍</div>
          <h1 className="font-display font-bold text-ink-950 text-6xl mb-3">404</h1>
          <h2 className="font-display font-semibold text-ink-950 text-2xl mb-2">Halaman Tidak Ditemukan</h2>
          <p className="text-ink-400 text-base mb-8 leading-relaxed font-sans">
            Halaman admin yang Anda cari tidak tersedia.
          </p>
          <Link to="/admin/dashboard" className="btn-admin btn-admin-primary">
            ← Kembali ke Dashboard
          </Link>
        </div>
      </div>
    </AppLayout>
  )
}

// ─── Admin Routes (hanya muncul di subdomain admin) ─────────────────────────

function AdminRoutes() {
  return (
    <Suspense fallback={
      <AppLayout>
        <div className="flex items-center gap-3 text-ink-400 font-sans text-sm">
          <div className="w-5 h-5 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
          Memuat halaman...
        </div>
      </AppLayout>
    }>
    <Routes>
      {/* Root → redirect ke dashboard */}
      <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />

      {/* Auth */}
      <Route path="/login" element={<LoginPage />} />

      {/* Admin dashboard & CRUD */}
      <Route path="/admin/dashboard" element={
        <ProtectedRoute requiredRole="admin"><AdminDashboardPage /></ProtectedRoute>
      } />
      <Route path="/admin/jadwal" element={
        <ProtectedRoute requiredRole="admin"><AdminJadwalPage /></ProtectedRoute>
      } />
      <Route path="/admin/jadwal/create" element={
        <ProtectedRoute requiredRole="admin"><AdminJadwalCreatePage /></ProtectedRoute>
      } />
      <Route path="/admin/jadwal/:id/edit" element={
        <ProtectedRoute requiredRole="admin"><AdminJadwalEditPage /></ProtectedRoute>
      } />
      {/* Admin Jemaat dihapus — tidak ada konsep member */}
      <Route path="/admin/berita" element={
        <ProtectedRoute requiredRole="admin"><AdminBeritaPage /></ProtectedRoute>
      } />
      <Route path="/admin/komisi" element={
        <ProtectedRoute requiredRole="admin"><AdminKomisiPage /></ProtectedRoute>
      } />
      <Route path="/admin/pengurus" element={
        <ProtectedRoute requiredRole="admin"><AdminPengurusPage /></ProtectedRoute>
      } />
      <Route path="/admin/bidang" element={
        <ProtectedRoute requiredRole="admin"><AdminBidangPage /></ProtectedRoute>
      } />
      <Route path="/admin/galeri" element={
        <ProtectedRoute requiredRole="admin"><AdminGaleriPage /></ProtectedRoute>
      } />
      <Route path="/admin/pengaturan" element={
        <ProtectedRoute requiredRole="admin"><AdminPengaturanPage /></ProtectedRoute>
      } />
      <Route path="/admin/laporan-keuangan" element={
        <ProtectedRoute requiredRole="admin"><AdminLaporanKeuanganPage /></ProtectedRoute>
      } />

      {/* 404 */}
      <Route path="*" element={<AdminNotFoundPage />} />
    </Routes>
    </Suspense>
  )
}

// ─── Public Routes (hanya muncul di domain publik) ──────────────────────────

function PublicRoutes() {
  return (
    <Routes>
      {/* Root — Landing Page */}
      <Route path="/" element={<WelcomePage />} />

      {/* Laporan Keuangan — login via modal di FinanceGuard */}
      <Route path="/laporan-keuangan" element={
        <FinanceGuard><FinanceReportPage /></FinanceGuard>
      } />
      <Route path="/jadwal" element={<JadwalPage />} />
      <Route path="/berita" element={<BeritaPage />} />
      <Route path="/berita/:id" element={<BeritaDetailPage />} />
      <Route path="/komisi" element={<KomisiPage />} />
      <Route path="/komisi/:id" element={<KomisiDetailPage />} />
      <Route path="/bidang" element={<BidangPage />} />
      <Route path="/bidang/:id" element={<BidangDetailPage />} />
      <Route path="/jadwal/:id" element={<JadwalDetailPage />} />
      <Route path="/galeri" element={<GaleriPage />} />
      <Route path="/galeri/:id" element={<GaleriDetailPage />} />
      <Route path="/struktur-organisasi" element={<StrukturOrganisasiPage />} />

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

// ─── Root Router ───────────────────────────────────────────────────────────

function AppRoutes() {
  const adminDomain = isAdminDomain()
  const isDev = import.meta.env.DEV

  // Production: strict subdomain separation
  if (adminDomain) {
    return <AdminRoutes />
  }

  // Development: include admin routes so /login and /admin/* work on localhost
  if (isDev) {
    return (
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen bg-ivory-100">
          <div className="w-10 h-10 border-4 border-gold-600 border-t-transparent rounded-full animate-spin" />
        </div>
      }>
      <Routes>
        {/* ── Public Routes ── */}
        <Route path="/" element={<WelcomePage />} />
        <Route path="/laporan-keuangan" element={
          <FinanceGuard><FinanceReportPage /></FinanceGuard>
        } />
        <Route path="/jadwal" element={<JadwalPage />} />
        <Route path="/berita" element={<BeritaPage />} />
        <Route path="/berita/:id" element={<BeritaDetailPage />} />
        <Route path="/komisi" element={<KomisiPage />} />
        <Route path="/komisi/:id" element={<KomisiDetailPage />} />
        <Route path="/bidang" element={<BidangPage />} />
        <Route path="/bidang/:id" element={<BidangDetailPage />} />
        <Route path="/jadwal/:id" element={<JadwalDetailPage />} />
        <Route path="/galeri" element={<GaleriPage />} />
        <Route path="/galeri/:id" element={<GaleriDetailPage />} />
        <Route path="/struktur-organisasi" element={<StrukturOrganisasiPage />} />

        {/* ── Admin Routes (dev only) ── */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/dashboard" element={
          <ProtectedRoute requiredRole="admin"><AdminDashboardPage /></ProtectedRoute>
        } />
        <Route path="/admin/jadwal" element={
          <ProtectedRoute requiredRole="admin"><AdminJadwalPage /></ProtectedRoute>
        } />
        <Route path="/admin/jadwal/create" element={
          <ProtectedRoute requiredRole="admin"><AdminJadwalCreatePage /></ProtectedRoute>
        } />
        <Route path="/admin/jadwal/:id/edit" element={
          <ProtectedRoute requiredRole="admin"><AdminJadwalEditPage /></ProtectedRoute>
        } />
        <Route path="/admin/berita" element={
          <ProtectedRoute requiredRole="admin"><AdminBeritaPage /></ProtectedRoute>
        } />
        <Route path="/admin/komisi" element={
          <ProtectedRoute requiredRole="admin"><AdminKomisiPage /></ProtectedRoute>
        } />
        <Route path="/admin/pengurus" element={
          <ProtectedRoute requiredRole="admin"><AdminPengurusPage /></ProtectedRoute>
        } />
        <Route path="/admin/bidang" element={
          <ProtectedRoute requiredRole="admin"><AdminBidangPage /></ProtectedRoute>
        } />
        <Route path="/admin/galeri" element={
          <ProtectedRoute requiredRole="admin"><AdminGaleriPage /></ProtectedRoute>
        } />
        <Route path="/admin/pengaturan" element={
          <ProtectedRoute requiredRole="admin"><AdminPengaturanPage /></ProtectedRoute>
        } />
        <Route path="/admin/laporan-keuangan" element={
          <ProtectedRoute requiredRole="admin"><AdminLaporanKeuanganPage /></ProtectedRoute>
        } />

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </Suspense>
    )
  }

  // Production: public domain only
  return <PublicRoutes />
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <ScrollToTop />
        <ErrorBoundary>
          <AuthProvider>
            <ToastProvider>
              <AppRoutes />
            </ToastProvider>
          </AuthProvider>
        </ErrorBoundary>
      </BrowserRouter>
    </HelmetProvider>
  )
}
