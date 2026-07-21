import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import ProtectedRoute from '@/components/ProtectedRoute'
import WelcomePage from '@/pages/public/WelcomePage'

// Auth Pages
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'

// Admin Pages — existing
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage'
import AdminJadwalPage from '@/pages/admin/AdminJadwalPage'
import AdminJadwalCreatePage from '@/pages/admin/AdminJadwalCreatePage'
import AdminJadwalEditPage from '@/pages/admin/AdminJadwalEditPage'
import AdminAbsensiPage from '@/pages/admin/AdminAbsensiPage'
import AdminKeuanganPage from '@/pages/admin/AdminKeuanganPage'

// Admin Pages — new
import AdminJemaatPage from '@/pages/admin/AdminJemaatPage'
import AdminBeritaPage from '@/pages/admin/AdminBeritaPage'
import AdminArtikelPage from '@/pages/admin/AdminArtikelPage'
import AdminKomisiPage from '@/pages/admin/AdminKomisiPage'
import AdminGaleriPage from '@/pages/admin/AdminGaleriPage'
import AdminSocialMediaPage from '@/pages/admin/AdminSocialMediaPage'
import AdminHeroBannerPage from '@/pages/admin/AdminHeroBannerPage'
import AdminHeroVideoPage from '@/pages/admin/AdminHeroVideoPage'
import AdminLaporanKeuanganPage from '@/pages/admin/AdminLaporanKeuanganPage'

// Jemaat Pages
import JemaatKeuanganPage from '@/pages/jemaat/JemaatKeuanganPage'
import JemaatJadwalPage from '@/pages/jemaat/JemaatJadwalPage'
import JemaatBeritaPage from '@/pages/jemaat/JemaatBeritaPage'
import JemaatArtikelPage from '@/pages/jemaat/JemaatArtikelPage'
import JemaatGaleriPage from '@/pages/jemaat/JemaatGaleriPage'
import JemaatProfilPage from '@/pages/jemaat/JemaatProfilPage'

function AppRoutes() {
  return (
    <Routes>
      {/* Root — Landing Page (public) */}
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
      <Route path="/admin/keuangan" element={
        <ProtectedRoute requiredRole="admin"><AdminKeuanganPage /></ProtectedRoute>
      } />

      {/* Admin — new menu pages */}
      <Route path="/admin/jemaat" element={
        <ProtectedRoute requiredRole="admin"><AdminJemaatPage /></ProtectedRoute>
      } />
      <Route path="/admin/berita" element={
        <ProtectedRoute requiredRole="admin"><AdminBeritaPage /></ProtectedRoute>
      } />
      <Route path="/admin/artikel" element={
        <ProtectedRoute requiredRole="admin"><AdminArtikelPage /></ProtectedRoute>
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
      <Route path="/admin/hero-banner" element={
        <ProtectedRoute requiredRole="admin"><AdminHeroBannerPage /></ProtectedRoute>
      } />
      <Route path="/admin/hero-video" element={
        <ProtectedRoute requiredRole="admin"><AdminHeroVideoPage /></ProtectedRoute>
      } />
      <Route path="/admin/laporan-keuangan" element={
        <ProtectedRoute requiredRole="admin"><AdminLaporanKeuanganPage /></ProtectedRoute>
      } />

      {/* Jemaat */}
      <Route path="/jemaat/keuangan" element={
        <ProtectedRoute requiredRole="anggota"><JemaatKeuanganPage /></ProtectedRoute>
      } />
      <Route path="/jemaat/jadwal" element={
        <ProtectedRoute requiredRole="anggota"><JemaatJadwalPage /></ProtectedRoute>
      } />
      <Route path="/jemaat/berita" element={
        <ProtectedRoute requiredRole="anggota"><JemaatBeritaPage /></ProtectedRoute>
      } />
      <Route path="/jemaat/artikel" element={
        <ProtectedRoute requiredRole="anggota"><JemaatArtikelPage /></ProtectedRoute>
      } />
      <Route path="/jemaat/galeri" element={
        <ProtectedRoute requiredRole="anggota"><JemaatGaleriPage /></ProtectedRoute>
      } />
      <Route path="/jemaat/profil" element={
        <ProtectedRoute requiredRole="anggota"><JemaatProfilPage /></ProtectedRoute>
      } />

      {/* 404 fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
