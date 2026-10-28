import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { HelmetProvider } from 'react-helmet-async'
import { ToastProvider } from '@/components/Toast'
import ErrorBoundary from '@/components/ErrorBoundary'
import FinanceGuard from '@/components/FinanceGuard'
import ScrollToTop from '@/components/ScrollToTop'
import PublicLayout from '@/components/PublicLayout'

// ─── Public Pages ─────────────────────────────────────────────────────────
import WelcomePage from '@/pages/public/WelcomePage'
import FinanceReportPage from '@/pages/public/FinanceReportPage'
import KomisiPage from '@/pages/public/KomisiPage'
import KomisiDetailPage from '@/pages/public/KomisiDetailPage'
import BidangPage from '@/pages/public/BidangPage'
import BidangDetailPage from '@/pages/public/BidangDetailPage'
import PengurusPage from '@/pages/public/PengurusPage'
import BeritaDetailPage from '@/pages/public/BeritaDetailPage'
import EventDetailPage from '@/pages/public/EventDetailPage'
import GaleriDetailPage from '@/pages/public/GaleriDetailPage'
import JadwalDetailPage from '@/pages/public/JadwalDetailPage'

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
          <Search size={72} className="mx-auto mb-6 text-ink-200" />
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

/**
 * App — SPA WEB PUBLIK (domain.com / localhost:5173 di dev).
 *
 * PISAH TOTAL dari panel admin (keputusan arsitektur 2026-08-04):
 *   - SPA ini TIDAK memuat /login admin, /admin/*, ataupun AuthProvider.
 *   - Admin dashboard hidup di SPA terpisah: AdminApp.tsx (admin.html).
 *   - Laporan keuangan di sini memakai token finance terpisah (FinanceGuard),
 *     bukan session admin — konsisten dengan "admin hanya login di panel".
 */
function AppRoutes() {
  return (
    <Routes>
      {/* ── Public Routes ── */}
      <Route path="/" element={<WelcomePage />} />
      <Route path="/laporan-keuangan" element={
        <FinanceGuard><FinanceReportPage /></FinanceGuard>
      } />
      <Route path="/jadwal" element={<JadwalPage />} />
      <Route path="/berita" element={<BeritaPage />} />
      <Route path="/berita/:id" element={<BeritaDetailPage />} />
      <Route path="/event/:id" element={<EventDetailPage />} />
      <Route path="/komisi" element={<KomisiPage />} />
      <Route path="/komisi/:id" element={<KomisiDetailPage />} />
      <Route path="/bidang" element={<BidangPage />} />
      <Route path="/bidang/:id" element={<BidangDetailPage />} />
      <Route path="/pengurus" element={<PengurusPage />} />
      <Route path="/jadwal/:id" element={<JadwalDetailPage />} />
      <Route path="/galeri" element={<GaleriPage />} />
      <Route path="/galeri/:id" element={<GaleriDetailPage />} />

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <ScrollToTop />
        <ErrorBoundary>
          <ToastProvider>
            <AppRoutes />
          </ToastProvider>
        </ErrorBoundary>
      </BrowserRouter>
    </HelmetProvider>
  )
}
