import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { AuthProvider } from '@/contexts/AuthContext'
import { ToastProvider } from '@/components/Toast'
import ErrorBoundary from '@/components/ErrorBoundary'
import ProtectedRoute from '@/components/ProtectedRoute'
import ScrollToTop from '@/components/ScrollToTop'
import AppLayout from '@/components/AppLayout'
import LoginPage from '@/pages/auth/LoginPage'

// ─── Admin Pages (lazy-loaded) ─────────────────────────────────────────
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'))
const AdminInformasiGerejaPage = lazy(() => import('@/pages/admin/AdminInformasiGerejaPage'))
const AdminJadwalPage = lazy(() => import('@/pages/admin/AdminJadwalPage'))
const AdminJadwalCreatePage = lazy(() => import('@/pages/admin/AdminJadwalCreatePage'))
const AdminJadwalEditPage = lazy(() => import('@/pages/admin/AdminJadwalEditPage'))
const AdminJadwalKomisiPage = lazy(() => import('@/pages/admin/AdminJadwalKomisiPage'))
const AdminBeritaPage = lazy(() => import('@/pages/admin/AdminBeritaPage'))
const AdminEventPage = lazy(() => import('@/pages/admin/AdminEventPage'))
const AdminKomisiPage = lazy(() => import('@/pages/admin/AdminKomisiPage'))
const AdminPengurusPage = lazy(() => import('@/pages/admin/AdminPengurusPage'))
const AdminBidangPage = lazy(() => import('@/pages/admin/AdminBidangPage'))
const AdminGaleriPage = lazy(() => import('@/pages/admin/AdminGaleriPage'))
const AdminLaporanKeuanganPage = lazy(() => import('@/pages/admin/AdminLaporanKeuanganPage'))
const AdminMemberPage = lazy(() => import('@/pages/admin/AdminMemberPage'))

// ─── Admin 404 (dengan AppLayout sidebar) ───────────────────────────────

function AdminNotFoundPage() {
  return (
    <AppLayout>
      <div className="flex items-center justify-center min-h-[70vh] px-6">
        <div className="text-center max-w-md">
          <Search size={72} className="mx-auto mb-6 text-ink-200" />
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

/**
 * AdminApp — SPA khusus panel admin (admin.domain.com / /admin.html di dev).
 *
 * PISAH TOTAL dari web publik (keputusan arsitektur 2026-08-04):
 *   - Web publik (App.tsx) TIDAK memuat /login, /admin/*, atau AuthProvider.
 *   - SPA ini SATU-SATUNYA tempat login admin & semua halaman CRUD.
 *   - Basename `/admin.html` saat dev (satu origin localhost:5173),
 *     `/` di production (admin.domain.com melayani admin.html sebagai root).
 */
export default function AdminApp() {
  // Di dev, admin SPA dilayani di /admin.html → semua rute ber-prefix /admin.html.
  // Di production, admin.domain.com melayani build ini di root → basename '/'.
  const basename = import.meta.env.DEV ? '/admin.html' : '/'

  return (
    <BrowserRouter basename={basename}>
      <ScrollToTop />
      <ErrorBoundary>
        <AuthProvider>
          <ToastProvider>
            <Suspense fallback={
              <div className="flex items-center justify-center min-h-screen bg-ivory-100">
                <div className="w-10 h-10 border-4 border-gold-600 border-t-transparent rounded-full animate-spin" />
              </div>
            }>
              <Routes>
                {/* Root → dashboard */}
                <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />

                {/* ── Auth ── */}
                <Route path="/login" element={<LoginPage />} />

                {/* ── Admin Routes ── */}
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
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
                <Route path="/admin/jadwal-komisi" element={
                  <ProtectedRoute requiredRole="admin"><AdminJadwalKomisiPage /></ProtectedRoute>
                } />
                <Route path="/admin/berita" element={
                  <ProtectedRoute requiredRole="admin"><AdminBeritaPage /></ProtectedRoute>
                } />
                <Route path="/admin/event" element={
                  <ProtectedRoute requiredRole="admin"><AdminEventPage /></ProtectedRoute>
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
                <Route path="/admin/informasi-gereja" element={
                  <ProtectedRoute requiredRole="admin"><AdminInformasiGerejaPage /></ProtectedRoute>
                } />
                <Route path="/admin/laporan-keuangan" element={
                  <ProtectedRoute requiredRole="admin"><AdminLaporanKeuanganPage /></ProtectedRoute>
                } />
                <Route path="/admin/member" element={
                  <ProtectedRoute requiredRole="admin"><AdminMemberPage /></ProtectedRoute>
                } />

                {/* 404 */}
                <Route path="*" element={<AdminNotFoundPage />} />
              </Routes>
            </Suspense>
          </ToastProvider>
        </AuthProvider>
      </ErrorBoundary>
    </BrowserRouter>
  )
}
