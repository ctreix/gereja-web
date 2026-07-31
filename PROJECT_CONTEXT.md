# PROJECT CONTEXT — Gereja DSCM Batu

> **Generated:** July 30, 2026
> **Stack:** Laravel 13 (Backend) · React 19 + Vite 6 + TypeScript 6 (Frontend) · Tailwind CSS 4 · MySQL

---

## 1. PROJECT OVERVIEW

### 1.1 Tujuan Website

Website resmi **Gereja DSCM Batu** (Diskusi dan Studi Karismatik Muda Batu) adalah sistem informasi gereja berbasis web yang menyediakan:

- **Landing page** untuk informasi publik (jadwal ibadah, berita, galeri, dll.)
- **Dashboard admin** untuk mengelola konten website
- **Laporan keuangan** yang transparan untuk jemaat (dengan login)
- **Struktur organisasi** lengkap gereja

### 1.2 Siapa Pengguna

| Tipe | Deskripsi | Akses |
|------|-----------|-------|
| **Guest / Publik** | Siapa saja yang membuka website | Semua halaman publik (informasi jadwal, berita, galeri, komisi, bidang, dll.) |
| **Admin** | Pengurus gereja yang mengelola konten | Login → Dashboard admin untuk CRUD seluruh konten |
| **Member/Jemaat** | Tidak ada role member | — (sistem hanya Guest + Admin) |

### 1.3 Arsitektur Multi-Subdomain

```
domain.com (public)          admin.domain.com (admin)
      │                              │
 React SPA + Vite              React SPA + Vite (same build)
      │                              │
      └──────────┬───────────────────┘
                 │
       Laravel 13 API (same backend)
       Sanctum stateful cookie-based auth
                 │
              MySQL
```

- Satu build frontend, di-deploy ke 2 lokasi
- Deteksi subdomain otomatis di runtime (`isAdminDomain()`)
- Session cookie terpisah untuk public dan admin (`SESSION_DOMAIN` dikosongkan)
- Di development (`localhost:5173`), **semua rute** public + admin ditampilkan

### 1.4 Workflow Utama

1. **Guest** membuka domain publik → melihat landing page → klik navigasi ke halaman detail
2. **Admin** membuka `admin.domain.com` atau `/login` di dev → login dengan kredensial → dashboard → CRUD konten
3. **Jemaat** membuka Laporan Keuangan → login via modal `FinanceGuard` → melihat laporan + grafik

---

## 2. FITUR WEBSITE (Publik)

| Fitur | Route | Page Component | API Endpoint | Controller | Model | Table |
|-------|-------|---------------|-------------|------------|-------|-------|
| **Beranda** | `/` | `WelcomePage` | — | — | — | — |
| **Tentang / Tim Pelayanan** | `/#tentang` | `About` (dalam `WelcomePage`) | `GET /organisasi` | `OrganisasiController` | `Pengurus` | `pengurus` |
| **Struktur Organisasi** | `/struktur-organisasi` | `StrukturOrganisasiPage` | `GET /organisasi` | `OrganisasiController` | `Pengurus`, `Komisi`, `Bidang` | `pengurus`, `komisis`, `bidangs` |
| **Jadwal Ibadah** | `/jadwal` | `JemaatJadwalPage` | `GET /jadwal` | `JadwalIbadahController` | `JadwalIbadah` | `jadwal_ibadah` |
| **Detail Jadwal** | `/jadwal/:id` | `JadwalDetailPage` | `GET /jadwal/{id}` | `JadwalIbadahController` | `JadwalIbadah` | `jadwal_ibadah` |
| **Komisi** | `/komisi` | `KomisiPage` | `GET /komisi` | `KomisiController` | `Komisi` | `komisis` |
| **Detail Komisi** | `/komisi/:id` | `KomisiDetailPage` | `GET /komisi/{id}` | `KomisiController` | `Komisi` | `komisis` |
| **Bidang Pelayanan** | `/bidang` | `BidangPage` | `GET /bidang` | `BidangController` | `Bidang` | `bidangs` |
| **Detail Bidang** | `/bidang/:id` | `BidangDetailPage` | `GET /bidang/{id}` | `BidangController` | `Bidang` | `bidangs` |
| **Berita** | `/berita` | `JemaatBeritaPage` | `GET /berita` | `BeritaController` | `Berita` | `beritas` |
| **Detail Berita** | `/berita/:id` | `BeritaDetailPage` | `GET /berita/{id}` | `BeritaController` | `Berita` | `beritas` |
| **Galeri** | `/galeri` | `JemaatGaleriPage` | `GET /galeri` | `GaleriAlbumController` | `GaleriAlbum` | `galeri_albums` |
| **Detail Galeri** | `/galeri/:id` | `GaleriDetailPage` | `GET /galeri/{id}` | `GaleriAlbumController` | `GaleriAlbum` | `galeri_albums` |
| **Laporan Keuangan** | `/laporan-keuangan` | `FinanceReportPage` | `GET /laporan-keuangan` | `LaporanKeuanganController` | `LaporanKeuangan` | `laporan_keuangans` |
| **Renungan** | (API saja) | — | `GET /renungan` | `RenunganController` | `Renungan` | `renungans` |

> **Catatan:** Tidak ada halaman detail untuk Renungan di frontend. Endpoint Renungan hanya ada di API.

---

## 3. FITUR ADMIN

Semua menu admin berada di subdomain `admin.domain.com` (atau `/admin/*` di mode dev). Di-protect oleh `ProtectedRoute` + `RoleMiddleware` (role: admin).

### 3.1 Dashboard

```
Route:        /admin/dashboard
Component:    AdminDashboardPage (lazy)
API:          GET /api/admin/dashboard
Controller:   AdminController@dashboard
```

Menampilkan:
- Statistik: total jadwal, berita, komisi, album, pengurus, bidang, users
- Ringkasan keuangan (total pemasukan, pengeluaran, saldo)
- Grafik bulanan (chart)
- Berita terbaru (5)
- Jadwal terbaru (5)

### 3.2 Jadwal Ibadah

```
Route:        /admin/jadwal, /admin/jadwal/create, /admin/jadwal/{id}/edit
Components:   AdminJadwalPage, AdminJadwalCreatePage, AdminJadwalEditPage
API:          GET/POST/PUT/DELETE /api/admin/jadwal
Controller:   JadwalIbadahController
```

| Field | Type | Notes |
|-------|------|-------|
| nama_ibadah | string | Nama ibadah |
| hari | string | Hari (Minggu, Sabtu, dll) |
| jam_mulai | time | Jam mulai |
| pendeta | string | Nama pendeta |
| lokasi | string | Default: "Main Hall Gereja" |
| status | enum: draft/publish | ✅ Status publish |

**Upload:** Tidak ada. **CRUD:** Full.

### 3.3 Berita

```
Route:        /admin/berita
Component:    AdminBeritaPage (lazy)
API:          GET/POST/PUT/DELETE /api/admin/berita
Controller:   BeritaController
```

| Field | Type | Notes |
|-------|------|-------|
| judul | string | |
| kategori | string | |
| thumbnail | string (path) | ✅ Upload gambar (max 5MB, jpeg/png/webp/gif/avif) |
| ringkasan | text | |
| tanggal | date | |
| status | enum: draft/publish | ✅ Status publish |

**Upload:** Thumbnail (`storage/app/public/berita/`). **Auto-delete** saat update/hapus.

### 3.4 Komisi

```
Route:        /admin/komisi
Component:    AdminKomisiPage (lazy)
API:          GET/POST/PUT/DELETE /api/admin/komisi
Controller:   KomisiController
```

| Field | Type | Notes |
|-------|------|-------|
| nama | string | |
| icon | string (emoji) | |
| foto | string (path) | ✅ Upload gambar |
| warna | string | |
| border | string | |
| badge | string | |
| deskripsi | text | |
| profil | text | |
| status | enum: draft/publish | ✅ Status publish |

**Upload:** Foto (`storage/app/public/komisi/`)

### 3.5 Pengurus (Struktur Organisasi)

```
Route:        /admin/pengurus
Component:    AdminPengurusPage (lazy)
API:          GET/POST/PUT/DELETE /api/admin/pengurus
Controller:   PengurusController
```

| Field | Type | Notes |
|-------|------|-------|
| nama | string | |
| foto | string (path) | ✅ Upload gambar |
| jabatan | string | Contoh: "Pendeta", "Sekretaris", "Bendahara" |
| kategori | enum: gembala_sidang, majelis, komisi | |
| komisi_id | FK → komisis (nullable) | Hanya jika kategori = komisi |
| deskripsi | text (nullable) | |
| urutan | tinyint | Untuk sorting |
| status | enum: draft/publish | ✅ Status publish |

**Upload:** Foto (`storage/app/public/pengurus/`)

### 3.6 Bidang Pelayanan

```
Route:        /admin/bidang
Component:    AdminBidangPage (lazy)
API:          GET/POST/PUT/DELETE /api/admin/bidang
Controller:   BidangController
```

| Field | Type | Notes |
|-------|------|-------|
| nama | string | |
| foto | string (path) | ✅ Upload gambar |
| ketua | string | Nama ketua bidang |
| deskripsi | text (nullable) | |
| icon | string (emoji) | |
| warna | string (nullable) | |
| urutan | tinyint | |
| status | enum: draft/publish | ✅ Status publish |

**Upload:** Foto (`storage/app/public/bidang/`)

### 3.7 Galeri

```
Route:        /admin/galeri
Component:    AdminGaleriPage (lazy)
API:          GET/POST/PUT/DELETE /api/admin/galeri + /api/admin/galeri-foto/*
Controller:   GaleriAlbumController + GaleriFotoController
```

| Album | Foto |
|-------|------|
| judul | album_id (FK) |
| deskripsi | image_path (file) |
| cover_image | data_url (backup) |
| status | filename |
| user_id | urutan |

**Upload:** Cover album + foto galeri (`storage/app/public/galeri/`). **Auto-cover** dari foto pertama. **Reorder** foto via batch update.

### 3.8 Laporan Keuangan

```
Route:        /admin/laporan-keuangan
Component:    AdminLaporanKeuanganPage (lazy)
API:          GET/POST/PUT/DELETE /api/admin/laporan-keuangan
Controller:   LaporanKeuanganController
```

| Field | Type | Notes |
|-------|------|-------|
| judul | string | |
| periode | string | |
| bulan | tinyint (nullable) | 1-12 |
| tahun | year (nullable) | |
| total_pemasukan | decimal(15,2) | Auto-hitung dari rincian |
| total_pengeluaran | decimal(15,2) | Auto-hitung dari rincian |
| saldo_awal | decimal(15,2) | |
| saldo | decimal(15,2) | Auto-hitung |
| deskripsi | text | |
| status | enum: draft/publish | ✅ Status publish |

**Rincian:** Setiap laporan bisa memiliki banyak `RincianKeuangan` dengan jenis `pemasukan`/`pengeluaran`, kategori, deskripsi, jumlah.

**Upload:** Tidak ada. **CRUD:** Full termasuk rincian.

### 3.9 Pengaturan Website

```
Route:        /admin/pengaturan
Component:    AdminPengaturanPage (lazy)
API:          GET /api/admin/pengaturan-website + POST
Controller:   PengaturanWebsiteController
```

| Field | Default |
|-------|---------|
| nama_gereja | "DSCM Batu" |
| logo | Upload (`storage/app/public/logo/`) |
| hero_image | Upload (`storage/app/public/hero/`) |
| tentang_gereja | (text) |
| alamat, google_maps, nomor_telepon, email | (string) |
| instagram, facebook, youtube, whatsapp | "#" (placeholder) |
| jam_ibadah_sesi1, jam_ibadah_sesi2 | "08.00 WIB", "17.00 WIB" |
| lokasi_ibadah, tahun_berdiri, jumlah_jemaat, jumlah_komisi | |
| deskripsi_singkat | |

**Upload:** Logo (`storage/app/public/logo/`), Hero (`storage/app/public/hero/`)

### 3.10 Renungan (CRUD)

```
Route:        /admin/renungan (implied via apiResource)
Component:    — (Tidak ada halaman admin khusus Renungan yang terlihat)
API:          /api/admin/renungan (implied in route)
Controller:   RenunganController
```

| Field | Type |
|-------|------|
| judul | string |
| ringkasan | text (nullable) |
| gambar | string (path) ✅ Upload |
| tanggal | date |
| status | enum: draft/publish |

> **Catatan:** Renungan memiliki controller dan model lengkap, tetapi **tidak** memiliki halaman CRUD admin yang terintegrasi di sidebar.

---

## 4. DATABASE

### 4.1 Tabel Aktif

| # | Tabel | Deskripsi | Relasi | FK |
|---|-------|-----------|--------|----|
| 1 | `users` | User admin | → `beritas` (user_id), `laporan_keuangans` (user_id), `galeri_albums` (user_id), `renungans` (user_id) | — |
| 2 | `sessions` | Session Sanctum | → `users` (user_id) | user_id |
| 3 | `cache` | Cache Laravel | — | — |
| 4 | `cache_locks` | Cache lock | — | — |
| 5 | `jobs` | Queue job | — | — |
| 6 | `job_batches` | Queue batch | — | — |
| 7 | `failed_jobs` | Failed job log | — | — |
| 8 | `personal_access_tokens` | Sanctum token (API token) | → `users` (tokenable) | tokenable_id |
| 9 | `jadwal_ibadah` | Jadwal ibadah | — | — |
| 10 | `beritas` | Berita/pengumuman | → `users` (user_id) | user_id |
| 11 | `galeri_albums` | Album galeri | → `users` (user_id) | user_id |
| 12 | `galeri_fotos` | Foto dalam album | → `galeri_albums` (album_id) | album_id |
| 13 | `komisis` | Komisi pelayanan | — | — |
| 14 | `laporan_keuangans` | Laporan keuangan | → `users` (user_id) | user_id |
| 15 | `rincian_keuangans` | Rincian per laporan | → `laporan_keuangans` (laporan_id) | laporan_id |
| 16 | `pengaturan_websites` | Pengaturan website (single row) | — | — |
| 17 | `renungans` | Renungan harian | → `users` (user_id) | user_id |
| 18 | `pengurus` | Pengurus (tim pelayanan) | → `komisis` (komisi_id, nullable) | komisi_id |
| 19 | `bidangs` | Bidang pelayanan | — | — |
| 20 | `anggota_bidangs` | Anggota bidang | → `bidangs` (bidang_id) | bidang_id |

### 4.2 Tabel yang Dihapus (via Migration Cleanup)

| Tabel | Alasan |
|-------|--------|
| `absensis` | Modul absensi tidak dipakai |
| `artikels` | Sisa development (diganti `beritas`) |
| `keuangans` | Sisa development (diganti `laporan_keuangans` + `rincian_keuangans`) |
| `password_reset_tokens` | Default Laravel (tidak dipakai, API-only) |

### 4.3 Diagram Relasi (Sederhana)

```
users 
  ├── beritas (user_id)
  ├── laporan_keuangans (user_id)
  ├── galeri_albums (user_id)
  ├── renungans (user_id)
  └── sessions (user_id)

galeri_albums
  └── galeri_fotos (album_id → cascade)

laporan_keuangans
  └── rincian_keuangans (laporan_id → cascade)

bidangs
  └── anggota_bidangs (bidang_id → cascade)

pengurus
  └── komisis (komisi_id → nullOnDelete)
```

### 4.4 Digunakan oleh Halaman

| Tabel | Halaman Publik | Admin |
|-------|---------------|-------|
| `users` | — | Dashboard, Pengaturan |
| `jadwal_ibadah` | Landing (Schedule), JadwalPage, JadwalDetail | AdminJadwal |
| `beritas` | Landing (News), BeritaPage, BeritaDetail | AdminBerita |
| `komisis` | Landing (Ministry), KomisiPage, KomisiDetail | AdminKomisi |
| `bidangs` + `anggota_bidangs` | Landing (BidangSection), BidangPage, BidangDetail | AdminBidang |
| `galeri_albums` + `galeri_fotos` | Landing (Gallery), GaleriPage, GaleriDetail | AdminGaleri |
| `laporan_keuangans` + `rincian_keuangans` | Landing (FinancePreview), FinanceReport | AdminLaporanKeuangan |
| `pengaturan_websites` | Landing (Hero, About, CallToAction/Footer) | AdminPengaturan |
| `pengurus` | Landing (About → Tim Pelayanan), StrukturOrganisasi | AdminPengurus |
| `renungans` | — (API only) | — (API only) |

---

## 5. ROUTING

### 5.1 Frontend (React Router)

#### Public Routes — `PublicRoutes()`

| Path | Component | Auth |
|------|-----------|------|
| `/` | `WelcomePage` | — |
| `/laporan-keuangan` | `FinanceReportPage` (via `FinanceGuard`) | Login modal |
| `/jadwal` | `JemaatJadwalPage` | — |
| `/berita` | `JemaatBeritaPage` | — |
| `/berita/:id` | `BeritaDetailPage` | — |
| `/komisi` | `KomisiPage` | — |
| `/komisi/:id` | `KomisiDetailPage` | — |
| `/bidang` | `BidangPage` | — |
| `/bidang/:id` | `BidangDetailPage` | — |
| `/jadwal/:id` | `JadwalDetailPage` | — |
| `/galeri` | `JemaatGaleriPage` | — |
| `/galeri/:id` | `GaleriDetailPage` | — |
| `/struktur-organisasi` | `StrukturOrganisasiPage` | — |
| `*` | `NotFoundPage` | — |

#### Admin Routes — `AdminRoutes()`

| Path | Component | Guard |
|------|-----------|-------|
| `/` | Redirect → `/admin/dashboard` | — |
| `/login` | `LoginPage` | — |
| `/admin/dashboard` | `AdminDashboardPage` (lazy) | `ProtectedRoute` role=admin |
| `/admin/jadwal` | `AdminJadwalPage` (lazy) | `ProtectedRoute` role=admin |
| `/admin/jadwal/create` | `AdminJadwalCreatePage` (lazy) | `ProtectedRoute` role=admin |
| `/admin/jadwal/:id/edit` | `AdminJadwalEditPage` (lazy) | `ProtectedRoute` role=admin |
| `/admin/berita` | `AdminBeritaPage` (lazy) | `ProtectedRoute` role=admin |
| `/admin/komisi` | `AdminKomisiPage` (lazy) | `ProtectedRoute` role=admin |
| `/admin/pengurus` | `AdminPengurusPage` (lazy) | `ProtectedRoute` role=admin |
| `/admin/bidang` | `AdminBidangPage` (lazy) | `ProtectedRoute` role=admin |
| `/admin/galeri` | `AdminGaleriPage` (lazy) | `ProtectedRoute` role=admin |
| `/admin/pengaturan` | `AdminPengaturanPage` (lazy) | `ProtectedRoute` role=admin |
| `/admin/laporan-keuangan` | `AdminLaporanKeuanganPage` (lazy) | `ProtectedRoute` role=admin |
| `*` | `AdminNotFoundPage` | — |

**Mode Development:** Semua rute public + admin digabung dalam satu `Routes`.

**Mode Production:** Deteksi subdomain (`isAdminDomain()`) → pilih `AdminRoutes()` atau `PublicRoutes()`.

### 5.2 Backend (Laravel API)

#### Public API (No Auth)

| Method | Endpoint | Controller | Method |
|--------|----------|------------|--------|
| GET | `/api/jadwal` | `JadwalIbadahController` | `index` |
| GET | `/api/jadwal/{id}` | `JadwalIbadahController` | `show` |
| GET | `/api/berita` | `BeritaController` | `index` |
| GET | `/api/berita/{berita}` | `BeritaController` | `show` |
| GET | `/api/galeri` | `GaleriAlbumController` | `index` |
| GET | `/api/galeri/{galeriAlbum}` | `GaleriAlbumController` | `show` |
| GET | `/api/komisi` | `KomisiController` | `index` |
| GET | `/api/komisi/{komisi}` | `KomisiController` | `show` |
| GET | `/api/renungan` | `RenunganController` | `index` |
| GET | `/api/renungan/{renungan}` | `RenunganController` | `show` |
| GET | `/api/laporan-keuangan` | `LaporanKeuanganController` | `index` |
| GET | `/api/laporan-keuangan/chart` | `LaporanKeuanganController` | `chartData` |
| GET | `/api/laporan-keuangan/years` | `LaporanKeuanganController` | `availableYears` |
| GET | `/api/laporan-keuangan/{laporanKeuangan}` | `LaporanKeuanganController` | `show` |
| GET | `/api/pengaturan-website` | `PengaturanWebsiteController` | `show` |
| GET | `/api/pengurus` | `PengurusController` | `index` |
| GET | `/api/pengurus/{pengurus}` | `PengurusController` | `show` |
| GET | `/api/bidang` | `BidangController` | `index` |
| GET | `/api/bidang/{bidang}` | `BidangController` | `show` |
| GET | `/api/organisasi` | `OrganisasiController` | `index` |

#### Auth API

| Method | Endpoint | Controller | Auth |
|--------|----------|------------|------|
| POST | `/api/login` | `AuthenticatedSessionController@store` | — |
| GET | `/api/login` | Redirect (401 JSON) | — |
| POST | `/api/logout` | `AuthenticatedSessionController@destroy` | sanctum |
| GET | `/api/user` | `UserController@currentUser` | sanctum |

#### Admin API (Auth + Role:Admin) — prefix `/api/admin`

| Method | Endpoint | Controller |
|--------|----------|------------|
| GET | `/dashboard` | `AdminController@dashboard` |
| CRUD | `/jadwal` | `JadwalIbadahController` (apiResource) |
| CRUD | `/berita` | `BeritaController` (apiResource) |
| CRUD | `/komisi` | `KomisiController` (apiResource) |
| CRUD | `/renungan` | `RenunganController` (apiResource) |
| CRUD | `/galeri` | `GaleriAlbumController` (apiResource) |
| GET/POST | `/galeri-foto` | `GaleriFotoController@index/store` |
| PUT | `/galeri-foto/{id}` | `GaleriFotoController@update` |
| POST | `/galeri-foto/reorder` | `GaleriFotoController@reorder` |
| DELETE | `/galeri-foto/{id}` | `GaleriFotoController@destroy` |
| GET/POST | `/laporan-keuangan/chart` | `LaporanKeuanganController@chartData` |
| GET/POST | `/laporan-keuangan/years` | `LaporanKeuanganController@availableYears` |
| CRUD | `/laporan-keuangan` | `LaporanKeuanganController` (apiResource) |
| GET | `/users` | `UserController@index` |
| GET/POST | `/pengaturan-website` | `PengaturanWebsiteController@show/update` |
| POST | `/pengaturan-website/upload-logo` | `PengaturanWebsiteController@uploadLogo` |
| POST | `/pengaturan-website/upload-hero` | `PengaturanWebsiteController@uploadHero` |
| CRUD | `/pengurus` | `PengurusController` (apiResource) |
| CRUD | `/bidang` | `BidangController` (apiResource) |
| GET/POST/PUT/DELETE | `/anggota-bidang` | `AnggotaBidangController` |

---

## 6. AUTHENTICATION

### 6.1 Teknologi

- **Laravel Sanctum** (stateful cookie-based SPA auth)
- Session disimpan di database (`SESSION_DRIVER=database`)
- Tidak menggunakan token manual (hanya cookie session)

### 6.2 Role

Hanya ada **satu role aktif**: `admin` (default di migration terakhir).

| Nama Role | Enum Value | Default |
|-----------|-----------|---------|
| Admin | `admin` | ✅ Ya (sejak migration `change_user_role_default_to_admin`) |

### 6.3 Flow Login

```
1. GET  /sanctum/csrf-cookie          → Dapatkan CSRF cookie
2. POST /api/login {email, password}  → Login (Laravel regenerates session)
3. GET  /api/user                     → Ambil data user yang login
```

### 6.4 Flow Logout

```
1. POST /api/logout → Laravel invalidate session + regenerate token
```

### 6.5 Middleware

| Middleware | File | Fungsi |
|-----------|------|--------|
| `auth:sanctum` | Laravel built-in | Memastikan user terautentikasi via session |
| `role:admin` | `RoleMiddleware.php` | Mengecek `auth()->user()->role === 'admin'` |

### 6.6 FinanceGuard (Frontend)

Komponen `FinanceGuard` digunakan di route `/laporan-keuangan` untuk menampilkan modal login jika user belum login. Setelah login berhasil, halaman laporan keuangan dapat diakses. Logout terjadi secara otomatis saat user pindah halaman (session browser).

---

## 7. LANDING PAGE (WelcomePage)

Halaman utama `/` terdiri dari section-section berikut (berurutan):

```
┌─────────────────────────────────────────┐
│  HERO (#home)                           │
│  - Component: Hero.tsx                  │
│  - Data: settings (hero_image, jam,     │
│           alamat) dari /pengaturan-      │
│           website                        │
│  - CTA: Jadwal Ibadah → /jadwal         │
│         Lihat Berita → /berita          │
│         Tentang Kami → scroll #tentang  │
├─────────────────────────────────────────┤
│  TENTANG (#tentang)                     │
│  - Component: About.tsx                 │
│  - Data: stats dari settings, tim       │
│           pelayanan dari /organisasi    │
│  - CTA: Lihat Seluruh Struktur          │
│         Organisasi → /struktur-         │
│         organisasi                       │
├─────────────────────────────────────────┤
│  JADWAL (#jadwal)                       │
│  - Component: Schedule.tsx              │
│  - Data: GET /jadwal (3 items)          │
│  - CTA: Lihat Semua Jadwal → /jadwal    │
├─────────────────────────────────────────┤
│  KOMISI (#komisi)                       │
│  - Component: Ministry.tsx              │
│  - Data: GET /komisi (4 items)          │
│  - CTA: Lihat Semua Komisi → /komisi    │
├─────────────────────────────────────────┤
│  BIDANG (#bidang)                       │
│  - Component: BidangSection.tsx         │
│  - Data: GET /bidang (3 items)          │
│  - CTA: Lihat Semua Bidang → /bidang    │
├─────────────────────────────────────────┤
│  BERITA (#berita)                       │
│  - Component: News.tsx                  │
│  - Data: GET /berita (all published)    │
│  - CTA: Lihat Semua Berita → /berita    │
├─────────────────────────────────────────┤
│  GALERI (#galeri)                       │
│  - Component: Gallery.tsx               │
│  - Data: GET /galeri (latest albums)    │
│  - CTA: Lihat Galeri → /galeri          │
├─────────────────────────────────────────┤
│  LAPORAN KEUANGAN (#laporan-keuangan)   │
│  - Component: FinancePreview.tsx        │
│  - Data: GET /laporan-keuangan          │
│  - CTA: Lihat Laporan → /laporan-       │
│         keuangan                         │
├─────────────────────────────────────────┤
│  KONTAK / CTA (#kontak)                 │
│  - Component: CallToAction.tsx          │
│  - Data: settings (kontak info)         │
│  - CTA: Jadwal Ibadah → /jadwal         │
├─────────────────────────────────────────┤
│  FOOTER                                 │
│  - Component: PublicFooter.tsx          │
│  - Navigasi ke semua halaman            │
│  - Kontak & lokasi                      │
└─────────────────────────────────────────┘
```

### Stack Umum Landing Section

Setiap section menggunakan pola yang sama:
- **Framer Motion** untuk animasi scroll (`whileInView`, `FadeUp`)
- **Loading skeleton** dari `LoadingSkeleton.tsx`
- **Error state** dengan `AlertTriangle` + pesan
- **Empty state** dengan emoji + judul + deskripsi
- **CTA link** ke halaman detail terkait

---

## 8. DETAIL PAGE

| Halaman | Route | Komponen | API | Fitur |
|---------|-------|----------|-----|-------|
| **Berita Detail** | `/berita/:id` | `BeritaDetailPage` | `GET /berita/{id}` | Breadcrumb, thumbnail, ringkasan, kategori badge |
| **Galeri Detail** | `/galeri/:id` | `GaleriDetailPage` | `GET /galeri/{id}` | Lightbox foto, grid foto, cover album |
| **Komisi Detail** | `/komisi/:id` | `KomisiDetailPage` | `GET /komisi/{id}` | Hero, deskripsi, profil |
| **Bidang Detail** | `/bidang/:id` | `BidangDetailPage` | `GET /bidang/{id}` | Hero, deskripsi, ketua, anggota grid |
| **Jadwal Detail** | `/jadwal/:id` | `JadwalDetailPage` | `GET /jadwal/{id}` | Jadwal lengkap, info pendeta/lokasi |

Setiap halaman detail:
- Memiliki **SEO component** (title + meta description)
- Memiliki **loading skeleton**, **not found state**, **error state**
- Menggunakan **PublicLayout** + **ExploreNav** di bagian bawah
- Breadcrumb navigasi (Beranda › Kategori › Detail)

---

## 9. STRUKTUR ORGANISASI

### 9.1 Model Organisasi

**Tidak ada** model `Organisasi` terpisah. Data struktur organisasi diperoleh dari **endpoint komposit**:

**`OrganisasiController@index`** → `GET /api/organisasi`

Mengembalikan:
```json
{
  "gembala_sidang": [ Pengurus, ... ],
  "majelis": [ Pengurus, ... ],
  "komisi": [ Komisi, ... ],
  "bidang": [ Bidang, ... ]
}
```

### 9.2 Model Pengurus

```php
class Pengurus extends Model {
    // table: pengurus
    // fillable: nama, foto, jabatan, kategori, komisi_id, deskripsi, urutan, status
    // kategori enum: 'gembala_sidang', 'majelis', 'komisi'
    // relasi: belongsTo(Komisi) — jika kategori = komisi
}
```

### 9.3 Role & Jabatan

| Kategori | Jabatan (contoh) | Deskripsi |
|----------|------------------|-----------|
| `gembala_sidang` | Pendeta, Gembala Sidang | Pemimpin tertinggi gereja |
| `majelis` | Sekretaris, Bendahara, Diaken, dll. | Majelis gereja |
| `komisi` | Ketua Komisi, Anggota Komisi | Terkait dengan komisi tertentu (via komisi_id) |

**Field `jabatan`** adalah string bebas (tidak terbatas enum). Admin bisa memasukkan jabatan apa saja.

### 9.4 Hubungan dengan Komisi

Pengurus dengan kategori `komisi` memiliki relasi `komisi_id` yang mengarah ke tabel `komisis`. Ini memungkinkan seorang pengurus menjadi anggota atau ketua dari suatu komisi.

### 9.5 Hubungan dengan Bidang

**Tidak ada** hubungan langsung antara `Pengurus` dan `Bidang`. Bidang memiliki anggota sendiri melalui tabel `anggota_bidangs` (nama, foto, jabatan) tanpa relasi ke `Pengurus`.

### 9.6 Yang Masih Kurang

| Masalah | Detail |
|---------|--------|
| **Tidak ada kategori Diaken/Sekretaris/Bendahara** | Hanya 3 kategori: `gembala_sidang`, `majelis`, `komisi`. Jabatan spesifik (Sekretaris, Bendahara, Diaken) disimpan di field `jabatan` sebagai string bebas. |
| **Tidak ada field urutan jabatan** | Yang ada hanya `urutan` per pengurus (untuk sorting). Tidak ada hierarki jabatan. |
| **Tidak ada field parent/atasan** | Tidak ada relasi hierarki antar pengurus. |
| **Tidak ada validator untuk jabatan** | Field `jabatan` adalah string free-text, tidak ada master data. |

---

## 10. KOMISI

### 10.1 Definisi

**Komisi** adalah unit pelayanan dalam gereja yang melayani kelompok tertentu (Anak, Pemuda, Wanita, Musik, Doa, Sosial, dll.). Setiap komisi memiliki fokus pelayanan spesifik.

### 10.2 Field

| Field | Type | Contoh |
|-------|------|--------|
| nama | string | "Komisi Anak" |
| icon | string (emoji) | "🧒" |
| foto | string (path) | "komisi/abc.jpg" |
| warna | string | "#FF6B6B" |
| border | string | CSS border |
| badge | string | "Anak" |
| deskripsi | text | "Melayani..." |
| profil | text | "Visi & Misi" |
| status | draft/publish | "publish" |

### 10.3 Relasi

- `Komisi` → hasMany `Pengurus` (via `komisi_id`)
- `Komisi` → tidak ada relasi ke `Bidang`

### 10.4 API

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/komisi` | Daftar komisi (published only untuk publik) |
| GET | `/api/komisi/{id}` | Detail komisi |
| POST | `/api/admin/komisi` | Buat komisi baru |
| PUT | `/api/admin/komisi/{id}` | Update komisi |
| DELETE | `/api/admin/komisi/{id}` | Hapus komisi |

### 10.5 Frontend

- **Landing:** `Ministry.tsx` — menampilkan max 4 komisi, card dengan foto/gradient, link ke detail
- **Halaman:** `KomisiPage` — grid semua komisi
- **Detail:** `KomisiDetailPage` — hero + deskripsi + profil
- **Admin:** `AdminKomisiPage` — CRUD + upload foto

---

## 11. BIDANG

### 11.1 Definisi

**Bidang** adalah unit pelayanan yang lebih operasional/teknis dalam gereja (Musik, Multimedia, Usher, dll.). Berbeda dengan komisi yang berfokus pada kelompok usia/jenis pelayanan.

### 11.2 Field

| Field | Type | Contoh |
|-------|------|--------|
| nama | string | "Bidang Musik" |
| foto | string (path) | "bidang/abc.jpg" |
| ketua | string | "Bpk. John" |
| deskripsi | text | "Bertanggung jawab..." |
| icon | string | "🎵" |
| warna | string | "#10B981" |
| urutan | tinyint | 0 |
| status | draft/publish | "publish" |

### 11.3 Relasi

- `Bidang` → hasMany `AnggotaBidang` (nama, foto, jabatan, urutan)
- `Bidang` → tidak ada relasi ke `Pengurus` atau `Komisi`

### 11.4 API

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/bidang` | Daftar bidang (published only untuk publik) |
| GET | `/api/bidang/{id}` | Detail + anggota |
| POST | `/api/admin/bidang` | Buat bidang baru |
| PUT | `/api/admin/bidang/{id}` | Update bidang |
| DELETE | `/api/admin/bidang/{id}` | Hapus bidang |

**Anggota Bidang:**
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/admin/anggota-bidang` | Daftar anggota (filter by bidang_id) |
| POST | `/api/admin/anggota-bidang` | Tambah anggota |
| PUT | `/api/admin/anggota-bidang/{id}` | Update anggota |
| DELETE | `/api/admin/anggota-bidang/{id}` | Hapus anggota |

### 11.5 Frontend

- **Landing:** `BidangSection.tsx` — max 3 bidang, card dengan foto/gradient
- **Halaman:** `BidangPage` — grid semua bidang
- **Detail:** `BidangDetailPage` — hero + deskripsi + ketua + anggota grid
- **Admin:** `AdminBidangPage` — CRUD + upload foto + kelola anggota

---

## 12. GALERI

### 12.1 Album

Setiap album memiliki:
- **judul**, **deskripsi**, **cover_image**, **status**
- **Cover image** bisa diupload langsung atau auto-set dari foto pertama
- Jika foto cover dihapus, cover otomatis pilih foto pertama atau null

### 12.2 Foto

Setiap foto dalam album memiliki:
- **image_path** — path relatif file (prioritas utama)
- **data_url** — backup untuk data base64 lama
- **filename** — nama file asli
- **urutan** — untuk sorting/reorder

### 12.3 Storage

- **Lokasi:** `storage/app/public/galeri/`
- **Format:** jpeg, png, webp, gif, avif
- **Max size:** 5 MB
- **Accessor:** `getDataUrlAttribute()` → resolve path ke full URL via `Storage::disk('public')->url()`

### 12.4 Auto-Cover Logic

1. Foto pertama yang diupload → auto-set sebagai cover album
2. Jika cover dihapus → auto-pilih foto pertama sebagai cover baru
3. Jika semua foto habis → cover = null
4. Update foto → jika foto itu adalah cover, cover ikut terupdate

### 12.5 Reorder

Batch update urutan foto via `POST /api/admin/galeri-foto/reorder`.

---

## 13. BERITA

### 13.1 Field

| Field | Type | Notes |
|-------|------|-------|
| judul | string | |
| kategori | string | "Pengumuman", "Event", "Sosial", "Misi", dll. |
| thumbnail | string (path, max 500) | ✅ Upload (storage/app/public/berita/) |
| ringkasan | text | |
| tanggal | date | |
| status | enum: draft/publish | ✅ Publish control |
| user_id | FK → users | |

### 13.2 Thumbnail

- Upload: `storage/app/public/berita/`
- Format: jpeg, png, webp, gif, avif
- Max size: 5 MB
- Accessor `getThumbnailAttribute()` → resolve ke full URL

---

## 14. LAPORAN KEUANGAN

### 14.1 Siapa yang Bisa Melihat

- **Guest:** Hanya melihat preview di landing page (`FinancePreview.tsx`)
- **Jemaat terautentikasi:** Melihat semua laporan + detail via `FinanceReportPage`
- **Admin:** Melihat semua termasuk draft

### 14.2 Login

- Guest klik "Lihat Laporan" → di-redirect ke `/laporan-keuangan`
- `FinanceGuard` menampilkan **modal login** jika user belum login
- Setelah login sukses, laporan keuangan bisa diakses
- Logout otomatis saat pindah halaman (session browser)

### 14.3 Preview Landing

`FinancePreview.tsx` menampilkan:
- Ringkasan total pemasukan/pengeluaran/saldo
- Daftar laporan terbaru (3 item)
- Bar chart sederhana

### 14.4 Detail Page

`FinanceReportPage` menampilkan:
- Summary cards (total pemasukan, pengeluaran, saldo)
- Filter: Semua / Per Tahun / Per Bulan
- Bar chart tahunan (Recharts) pemasukan vs pengeluaran
- Daftar laporan → klik → detail view:
  - Header (periode, bulan/tahun)
  - Ringkasan saldo (awal, pemasukan, pengeluaran, akhir)
  - Tabel rincian pemasukan (kategori, jumlah, %)
  - Tabel rincian pengeluaran (kategori, jumlah, %)
  - Deskripsi

---

## 15. STORAGE

### 15.1 Folder Upload

| Modul | Storage Path | Disk |
|-------|-------------|------|
| Logo Gereja | `logo/` | public |
| Hero Image | `hero/` | public |
| Berita (thumbnail) | `berita/` | public |
| Komisi (foto) | `komisi/` | public |
| Bidang (foto) | `bidang/` | public |
| Galeri (cover + foto) | `galeri/` | public |
| Pengurus (foto) | `pengurus/` | public |
| Anggota Bidang (foto) | `anggota-bidang/` | public |
| Renungan (gambar) | `renungan/` | public |

### 15.2 Storage

- **Driver:** `local` (disk `public`)
- **Lokasi:** `backend/storage/app/public/`
- **Symbolic link:** `php artisan storage:link` → `backend/public/storage` → `backend/storage/app/public`

### 15.3 Helper Image URL

```typescript
// frontend/src/lib/utils.ts
function getImageUrl(url: string | null | undefined): string | null
```

Aturan:
1. `null`/`undefined`/empty → return `null`
2. `http://...` / `https://...` / `data:...` → return as-is
3. Path relatif → prepend `API_BASE_URL` (dari `VITE_API_URL`)

Backend juga memiliki **Accessor** di setiap model untuk resolve path ke URL:
```php
// Contoh di Pengurus model
public function getFotoAttribute($value): ?string {
    if (!$value) return null;
    if (str_starts_with($value, 'data:') || str_starts_with($value, 'http')) return $value;
    return Storage::disk('public')->url($value);
}
```

---

## 16. DESIGN SYSTEM

### 16.1 Tema Warna

| Token | Value | Penggunaan |
|-------|-------|------------|
| `ivory-50` | `#FEFEFE` | Background halus |
| `ivory-100` | `#FDFAF6` | Background utama |
| `ivory-200` | `#F7F0E6` | Border, divider |
| `gold-500` | `#EDBC22` | Gold utama |
| `gold-600` | `#CA9118` | Gold gelap (CTA, badge) |
| `gold-700` | `#A66E12` | Hover state |
| `ink-950` | `#121211` | Teks utama, bg dark |
| `ink-900` | `#222221` | Teks sekunder |
| `ink-500` | `#636362` | Teks tersier |
| `ink-400` | `#838381` | Teks hint |

### 16.2 Typography

| Font | Digunakan untuk |
|------|----------------|
| **Inter** (sans-serif) | Body, navigasi, tombol, tabel |
| **Cormorant Garamond** (serif/display) | Heading, judul besar, nama |

### 16.3 Komponen Kunci

| Komponen | Class CSS | Radius | Shadow |
|----------|-----------|--------|--------|
| Button Primary | `btn-primary` | 100px (pill) | Gold shadow |
| Button Ghost Light | `btn-ghost-light` | 100px | — |
| Button Ghost Dark | `btn-ghost-dark` | 100px | — |
| Button Admin | `btn-admin btn-admin-primary` | 100px | Gold shadow |
| Card Luxury | `card-luxury` | 20px | Layered shadow |
| Card Admin | `glass` / `stat-card` | 18px | Layered shadow |
| Input Admin | `input-admin` | 12px | Gold focus ring |
| Badge Publish | `badge-admin badge-publish` | 100px | Green |
| Badge Draft | `badge-admin badge-draft` | 100px | Amber |
| Schedule Card | `schedule-card` | 18px | Gold left bar |
| Gold Text | `gold-text` | — | Gradient gold |
| Section Label | `section-label` | — | Gold line + text |

### 16.4 Animasi

| Animasi | Class | Deskripsi |
|---------|-------|-----------|
| Live pulse | `live-dot` | Box shadow pulse |
| Nav underline | `.nav-link::after` | Hover underline |
| Card hover | `.card-luxury:hover` | Lift + shadow |
| Schedule hover | `.schedule-card:hover` | Lift + shadow |
| Article hover | `.article-row:hover` | Number color + CTA rotate |
| Ministry hover | `.ministry-card:hover` | Image zoom + text reveal |

### 16.5 Scrollbar

Kustom scrollbar: gold (#CA9118) thumb di atas ivory (#FDFAF6) track.

---

## 17. PROJECT TREE (Ringkas)

### 17.1 Frontend (`frontend/`)

```
frontend/
├── src/
│   ├── main.tsx                    # Entry point
│   ├── App.tsx                     # Router + layout
│   ├── index.css                   # Tailwind + design system
│   ├── config/
│   │   └── domain.ts               # Subdomain detection
│   ├── contexts/
│   │   └── AuthContext.tsx          # Auth state management
│   ├── hooks/
│   │   ├── useImageUpload.ts
│   │   └── useLocalStorage.ts
│   ├── lib/
│   │   ├── api.ts                  # Axios instance + interceptor
│   │   ├── utils.ts                # getImageUrl, formatRupiah, scroll helpers
│   │   └── imageSpecs.ts           # Image upload specs guide
│   ├── types/
│   │   └── index.ts                # All TypeScript interfaces
│   ├── components/
│   │   ├── AppLayout.tsx            # Admin layout (sidebar)
│   │   ├── PublicLayout.tsx         # Public layout
│   │   ├── PublicNavbar.tsx         # Public navigation
│   │   ├── PublicFooter.tsx         # Public footer
│   │   ├── ExploreNav.tsx           # Bottom navigation card
│   │   ├── FinanceGuard.tsx         # Finance login modal
│   │   ├── ProtectedRoute.tsx       # Auth guard
│   │   ├── SEO.tsx                  # Meta tags
│   │   ├── UploadField.tsx          # File upload component
│   │   ├── Toast.tsx                # Toast notifications
│   │   ├── ErrorBoundary.tsx        # Error boundary
│   │   ├── ScrollToTop.tsx
│   │   ├── PageSkeleton.tsx         # Reusable skeletons
│   │   └── welcome/                # Landing page sections
│   │       ├── Hero.tsx
│   │       ├── About.tsx
│   │       ├── Schedule.tsx
│   │       ├── Ministry.tsx
│   │       ├── BidangSection.tsx
│   │       ├── News.tsx
│   │       ├── Gallery.tsx
│   │       ├── FinancePreview.tsx
│   │       ├── CallToAction.tsx
│   │       ├── BackToTop.tsx
│   │       ├── FadeUp.tsx
│   │       ├── Label.tsx
│   │       └── LoadingSkeleton.tsx
│   └── pages/
│       ├── auth/
│       │   └── LoginPage.tsx
│       ├── public/
│       │   ├── WelcomePage.tsx
│       │   ├── StrukturOrganisasiPage.tsx
│       │   ├── FinanceReportPage.tsx
│       │   ├── KomisiPage.tsx → KomisiDetailPage.tsx
│       │   ├── BidangPage.tsx → BidangDetailPage.tsx
│       │   ├── BeritaDetailPage.tsx
│       │   ├── GaleriDetailPage.tsx
│       │   └── JadwalDetailPage.tsx
│       ├── jemaat/
│       │   ├── JemaatJadwalPage.tsx
│       │   ├── JemaatBeritaPage.tsx
│       │   └── JemaatGaleriPage.tsx
│       └── admin/
│           ├── AdminDashboardPage.tsx
│           ├── AdminJadwalPage.tsx
│           ├── AdminJadwalCreatePage.tsx
│           ├── AdminJadwalEditPage.tsx
│           ├── AdminBeritaPage.tsx
│           ├── AdminKomisiPage.tsx
│           ├── AdminPengurusPage.tsx
│           ├── AdminBidangPage.tsx
│           ├── AdminGaleriPage.tsx
│           ├── AdminPengaturanPage.tsx
│           └── AdminLaporanKeuanganPage.tsx
```

### 17.2 Backend (`backend/`)

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Controller.php
│   │   │   ├── AdminController.php
│   │   │   ├── BeritaController.php
│   │   │   ├── BidangController.php + AnggotaBidangController.php
│   │   │   ├── GaleriAlbumController.php + GaleriFotoController.php
│   │   │   ├── JadwalIbadahController.php
│   │   │   ├── KomisiController.php
│   │   │   ├── LaporanKeuanganController.php
│   │   │   ├── OrganisasiController.php
│   │   │   ├── PengaturanWebsiteController.php
│   │   │   ├── PengurusController.php
│   │   │   ├── RenunganController.php
│   │   │   └── Auth/
│   │   │       ├── AuthenticatedSessionController.php
│   │   │       └── UserController.php
│   │   ├── Middleware/
│   │   │   └── RoleMiddleware.php
│   │   └── Requests/
│   │       ├── Auth/LoginRequest.php
│   │       └── ProfileUpdateRequest.php
│   └── Models/
│       ├── User.php
│       ├── AnggotaBidang.php
│       ├── Berita.php
│       ├── Bidang.php
│       ├── GaleriAlbum.php
│       ├── GaleriFoto.php
│       ├── JadwalIbadah.php
│       ├── Komisi.php
│       ├── LaporanKeuangan.php
│       ├── PengaturanWebsite.php
│       ├── Pengurus.php
│       ├── Renungan.php
│       └── RincianKeuangan.php
├── database/
│   ├── migrations/ (34 file migration)
│   └── seeders/
│       └── DatabaseSeeder.php
├── routes/
│   ├── api.php        # All API routes
│   ├── web.php
│   ├── auth.php
│   └── console.php
└── config/
    ├── cors.php        # CORS config (FRONTEND_URL, ADMIN_URL)
    ├── sanctum.php     # Sanctum config
    ├── session.php     # Session config
    └── ...
```

---

## 18. TODO — Fitur yang Belum Selesai / Placeholder / Deprecated

### 18.1 Belum Selesai

| Fitur | Masalah |
|-------|---------|
| **Renungan CRUD Admin** | Controller & model ada, API route ada, tapi tidak ada halaman admin CRUD di sidebar. Renungan tidak muncul di frontend publik (hanya API). |
| **Renungan Frontend** | Tidak ada halaman publik untuk menampilkan renungan. Component `welcome/Renungan.tsx` sudah dihapus (dari git diff). |
| **Kontak Section** | Landing section `CallToAction.tsx` (id="kontak") menampilkan info kontak dari settings, tapi tidak ada form kontak atau fungsionalitas kirim pesan. |

### 18.2 Placeholder / Hardcode

| Lokasi | Detail |
|--------|--------|
| **About.tsx** | Teks "Gereja DSCM Batu adalah persekutuan..." di-hardcode (bukan dari settings) |
| **Stats tahun berdiri** | Fallback `'1998'` jika settings null |
| **Social media links** | `instagram`, `facebook`, `youtube`, `whatsapp` di settings default ke `'#'` |
| **Footer teks** | "Jl. Raya Batu No. 123, Kota Batu, Jawa Timur 65314" — hardcode di PublicFooter.tsx |
| **Footer kontak** | `+62 812-3456-7890`, `info@gerejadscmbatu.org` — hardcode |
| **LoadingSkeleton** | `MinistrySkeleton` tidak memiliki animasi gradient. `ScheduleSkeleton` memiliki gradient tapi menggunakan `@keyframes` kustom. |
| **Hero CTA** | "Sekolah Minggu · 08.00 WIB" di-hardcode di Hero.tsx |

### 18.3 Deprecated / Tidak Dipakai

| Item | Alasan |
|------|--------|
| `absensis` table (dropped) | Modul absensi jemaat tidak jadi dipakai |
| `artikels` table (dropped) | Diganti oleh `beritas` |
| `keuangans` table (dropped) | Diganti oleh `laporan_keuangans` + `rincian_keuangans` |
| `password_reset_tokens` table (dropped) | Tidak ada fitur reset password |
| User role `member` | Default diubah ke `admin`, role member tidak pernah digunakan |
| `JemaatController.php` (deleted) | Controller untuk role member (tidak dipakai) |
| `ProfileController.php` (deleted) | Manajemen profil (tidak dipakai) |
| `welcome/Renungan.tsx` (deleted) | Halaman renungan dihapus dari landing |
| `welcome/JoinUs.tsx` (deleted) | Tidak dipakai |
| `welcome/Kontak.tsx` (deleted) | Diganti oleh `CallToAction.tsx` |
| `welcome/Scripture.tsx` (deleted) | Tidak dipakai |

### 18.4 Catatan Penting

| Item | Catatan |
|------|---------|
| **Tidak ada data seed** | `DatabaseSeeder.php` hanya menjalankan migrasi. Tidak ada seeder untuk data demo. |
| **Renungan API ada tapi tidak dipakai frontend** | Endpoint `/api/renungan` aktif tapi tidak ada halaman publik atau admin yang menggunakannya. |
| **Halaman Berita tidak ada detail di landing** | `News.tsx` di landing hanya menampilkan preview, klik → `/berita`. Tidak ada halaman `/berita` yang menampilkan grid semua berita? Ada `JemaatBeritaPage.tsx`. |
| **Galeri di landing** | `Gallery.tsx` menggunakan `GaleriAlbum` dengan `foto`, menampilkan grid foto + link ke detail. |

---

## 19. PERTANYAAN UNTUK KLIEN

Berdasarkan analisis source code, berikut pertanyaan yang perlu dikonfirmasi:

### 19.1 Struktur Organisasi

1. **Apa perbedaan antara Komisi dan Bidang Pelayanan di DSCM Batu?** — Dari kode, Bidang memiliki anggota sendiri (AnggotaBidang), sementara Komisi bisa memiliki Pengurus yang terkait via komisi_id. Apakah ini sesuai dengan struktur organisasi gereja sebenarnya?

2. **Apakah Majelis termasuk dalam Tim Pelayanan?** — Saat ini, landing `About.tsx` menggabungkan `gembala_sidang` + `majelis` sebagai "Tim Pelayanan". Apakah ini benar?

3. **Bagaimana urutan hierarki jabatan yang benar?** — Saat ini hanya ada field `urutan` (angka) untuk sorting. Apakah perlu hierarki tetap seperti: Pendeta → Sekretaris → Bendahara → Diaken → ...?

4. **Apakah Pengurus dengan kategori `komisi` perlu ditampilkan di halaman Struktur Organisasi?** — Saat ini endpoint `/organisasi` hanya mengembalikan `gembala_sidang` + `majelis` untuk pengurus (tidak termasuk kategori `komisi`).

5. **Apakah Diaken adalah kategori atau jabatan?** — Saat ini hanya ada 3 kategori: `gembala_sidang`, `majelis`, `komisi`. Diaken disimpan sebagai field `jabatan`. Apakah ini sudah sesuai?

### 19.2 Fitur

6. **Apakah halaman Renungan akan digunakan?** — Controller, model, dan API route sudah ada, tapi tidak ada halaman publik atau admin. Apakah ini fitur yang akan datang atau sudah deprecated?

7. **Apakah perlu form kontak (kirim pesan)?** — Saat ini landing section "Kontak" hanya menampilkan info (alamat, telepon, email, medsos), tidak ada form.

8. **Apakah perlu ada data dummy/seed untuk demo?** — Database seeder tidak mengisi data contoh. Apakah perlu seed data untuk presentasi?

### 19.3 Konten

9. **Apakah teks "Gereja DSCM Batu adalah persekutuan..." sudah final?** — Teks ini di-hardcode di About.tsx, bukan dari database settings.

10. **Apakah informasi kontak di Footer (alamat, telepon, email) sudah benar?** — Saat ini di-hardcode di `PublicFooter.tsx`. Sebaiknya diambil dari database `pengaturan_websites` jika sudah dikonfigurasi.

### 19.4 Teknis

11. **Apakah role `member` akan digunakan di masa depan?** — Saat ini default role adalah `admin` dan tidak ada sistem registrasi member. Apakah ada rencana untuk membuka pendaftaran jemaat?

12. **Apakah struktur data Pengurus sudah cukup?** — Field `jabatan` adalah string bebas tanpa master data. Apakah perlu dibuat master data jabatan? Atau cukup seperti sekarang?
