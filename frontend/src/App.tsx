import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { ToastProvider } from '@/components/Toast'
import ErrorBoundary from '@/components/ErrorBoundary'
import ProtectedRoute from '@/components/ProtectedRoute'
import PublicLayout from '@/components/PublicLayout'
import WelcomePage from '@/pages/public/WelcomePage'

// Auth Pages
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'

// Admin Pages
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage'
import AdminJadwalPage from '@/pages/admin/AdminJadwalPage'
import AdminJadwalCreatePage from '@/pages/admin/AdminJadwalCreatePage'
import AdminJadwalEditPage from '@/pages/admin/AdminJadwalEditPage'
import AdminAbsensiPage from '@/pages/admin/AdminAbsensiPage'
import AdminJemaatPage from '@/pages/admin/AdminJemaatPage'
import AdminBeritaPage from '@/pages/admin/AdminBeritaPage'
import AdminArtikelPage from '@/pages/admin/AdminArtikelPage'
import AdminRenunganPage from '@/pages/admin/AdminRenunganPage'
import AdminKomisiPage from '@/pages/admin/AdminKomisiPage'
import AdminGaleriPage from '@/pages/admin/AdminGaleriPage'
import AdminSocialMediaPage from '@/pages/admin/AdminSocialMediaPage'
import AdminLaporanKeuanganPage from '@/pages/admin/AdminLaporanKeuanganPage'

// Jemaat Pages
import JemaatKeuanganPage from '@/pages/jemaat/JemaatKeuanganPage'
import JemaatJadwalPage from '@/pages/jemaat/JemaatJadwalPage'
import JemaatBeritaPage from '@/pages/jemaat/JemaatBeritaPage'
import JemaatArtikelPage from '@/pages/jemaat/JemaatArtikelPage'
import JemaatGaleriPage from '@/pages/jemaat/JemaatGaleriPage'
import JemaatProfilPage from '@/pages/jemaat/JemaatProfilPage'

// ─── 404 Page ────────────────────────────────────────────────────────────────

function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="flex items-center justify-center min-h-[70vh] px-6">
        <div className="text-center max-w-md">
          <div className="text-8xl mb-6">🔍</div>
          <h1 className="text-4xl font-extrabold text-white mb-3">404</h1>
          <h2 className="text-xl font-bold text-white mb-2">Halaman Tidak Ditemukan</h2>
          <p className="text-slate-400 text-base mb-8 leading-relaxed">
            Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan.
            Periksa kembali URL atau kembali ke halaman utama.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/"
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition"
            >
              ← Kembali ke Beranda
            </Link>
            <button
              onClick={() => window.history.back()}
              className="px-6 py-3 rounded-xl border border-slate-600 hover:border-slate-500 text-slate-300 hover:text-white font-semibold transition"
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
      <Route path="/register" element={<RegisterPage />} />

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
      <Route path="/admin/absensi" element={
        <ProtectedRoute requiredRole="admin"><AdminAbsensiPage /></ProtectedRoute>
      } />
      <Route path="/admin/jemaat" element={
        <ProtectedRoute requiredRole="admin"><AdminJemaatPage /></ProtectedRoute>
      } />
      <Route path="/admin/berita" element={
        <ProtectedRoute requiredRole="admin"><AdminBeritaPage /></ProtectedRoute>
      } />
      <Route path="/admin/artikel" element={
        <ProtectedRoute requiredRole="admin"><AdminArtikelPage /></ProtectedRoute>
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
      <Route path="/admin/social-media" element={
        <ProtectedRoute requiredRole="admin"><AdminSocialMediaPage /></ProtectedRoute>
      } />
      <Route path="/admin/laporan-keuangan" element={
        <ProtectedRoute requiredRole="admin"><AdminLaporanKeuanganPage /></ProtectedRoute>
      } />

      {/* Public Pages */}
      <Route path="/jadwal" element={<JemaatJadwalPage />} />
      <Route path="/berita" element={<JemaatBeritaPage />} />
      <Route path="/artikel" element={<JemaatArtikelPage />} />
      <Route path="/galeri" element={<JemaatGaleriPage />} />

      {/* Member-only Pages */}
      <Route path="/jemaat/keuangan" element={
        <ProtectedRoute requiredRole="anggota"><JemaatKeuanganPage /></ProtectedRoute>
      } />
      <Route path="/jemaat/profil" element={
        <ProtectedRoute requiredRole="anggota"><JemaatProfilPage /></ProtectedRoute>
      } />

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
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
