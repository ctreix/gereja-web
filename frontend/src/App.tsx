import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { ToastProvider } from '@/components/Toast'
import ErrorBoundary from '@/components/ErrorBoundary'
import ProtectedRoute from '@/components/ProtectedRoute'
import ScrollToTop from '@/components/ScrollToTop'
import PublicLayout from '@/components/PublicLayout'
import WelcomePage from '@/pages/public/WelcomePage'
import FinanceReportPage from '@/pages/public/FinanceReportPage'
import KomisiPage from '@/pages/public/KomisiPage'
import KomisiDetailPage from '@/pages/public/KomisiDetailPage'
import RenunganPage from '@/pages/public/RenunganPage'
import BeritaDetailPage from '@/pages/public/BeritaDetailPage'
import GaleriDetailPage from '@/pages/public/GaleriDetailPage'
import JadwalDetailPage from '@/pages/public/JadwalDetailPage'
import RenunganDetailPage from '@/pages/public/RenunganDetailPage'

// Auth Pages
import LoginPage from '@/pages/auth/LoginPage'
// Admin Pages
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage'
import AdminPengaturanPage from '@/pages/admin/AdminPengaturanPage'
import AdminJadwalPage from '@/pages/admin/AdminJadwalPage'
import AdminJadwalCreatePage from '@/pages/admin/AdminJadwalCreatePage'
import AdminJadwalEditPage from '@/pages/admin/AdminJadwalEditPage'
import AdminJemaatPage from '@/pages/admin/AdminJemaatPage'
import AdminBeritaPage from '@/pages/admin/AdminBeritaPage'

import AdminRenunganPage from '@/pages/admin/AdminRenunganPage'
import AdminKomisiPage from '@/pages/admin/AdminKomisiPage'
import AdminGaleriPage from '@/pages/admin/AdminGaleriPage'
import AdminLaporanKeuanganPage from '@/pages/admin/AdminLaporanKeuanganPage'

// Jemaat Pages — semua sudah publik kecuali profil
import JemaatJadwalPage from '@/pages/jemaat/JemaatJadwalPage'
import JemaatBeritaPage from '@/pages/jemaat/JemaatBeritaPage'
import JemaatGaleriPage from '@/pages/jemaat/JemaatGaleriPage'

// ─── 404 Page ────────────────────────────────────────────────────────────────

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

function AppRoutes() {
  return (
    <Routes>
      {/* Root — Landing Page */}
      <Route path="/" element={<WelcomePage />} />

      {/* Auth */}
      <Route path="/login" element={<LoginPage />} />

      {/* Admin */}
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
      <Route path="/admin/jemaat" element={
        <ProtectedRoute requiredRole="admin"><AdminJemaatPage /></ProtectedRoute>
      } />
      <Route path="/admin/berita" element={
        <ProtectedRoute requiredRole="admin"><AdminBeritaPage /></ProtectedRoute>
      } />

      <Route path="/admin/renungan" element={
        <ProtectedRoute requiredRole="admin"><AdminRenunganPage /></ProtectedRoute>
      } />
      <Route path="/admin/komisi" element={
        <ProtectedRoute requiredRole="admin"><AdminKomisiPage /></ProtectedRoute>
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

      {/* Public Pages */}
      <Route path="/laporan-keuangan" element={<FinanceReportPage />} />
      <Route path="/jadwal" element={<JemaatJadwalPage />} />
      <Route path="/berita" element={<JemaatBeritaPage />} />
      <Route path="/berita/:id" element={<BeritaDetailPage />} />
      <Route path="/renungan" element={<RenunganPage />} />
      <Route path="/komisi" element={<KomisiPage />} />
      <Route path="/komisi/:id" element={<KomisiDetailPage />} />

      <Route path="/jadwal/:id" element={<JadwalDetailPage />} />
      <Route path="/renungan/:id" element={<RenunganDetailPage />} />
      <Route path="/galeri" element={<JemaatGaleriPage />} />
      <Route path="/galeri/:id" element={<GaleriDetailPage />} />

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default function App() {
  return (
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
  )
}
