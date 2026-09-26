# Gereja Web — DSCM Batu (Development)

Website resmi Gereja DSCM Batu — sistem informasi gereja berbasis React + Laravel.

## Persyaratan

- PHP 8.3+
- MySQL
- Node.js 20+
- Composer

## Setup Lokal

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env — sesuaikan DB_DATABASE, DB_USERNAME, DB_PASSWORD
php artisan key:generate
php artisan migrate
php artisan db:seed --class=DatabaseSeeder
php artisan serve
# → http://localhost:8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

## Akses

| Role | Kredensial | Akses |
|------|------------|-------|
| Guest | — | Semua halaman publik |
| Admin | username `admin` + password | `/login` → `/admin/dashboard` |
| Member | username + password (dibuat oleh admin) | `/laporan-keuangan` (login finance) |

> Password admin ditentukan oleh `ADMIN_PASSWORD` di `.env`. Jalankan `php artisan db:seed --class=DatabaseSeeder` untuk membuat/memastikan akun admin (username `admin`).

## Autentikasi — Username + Password

**Email bukan credential dan bukan atribut akun.** Semua akun (admin maupun
member) hanya membutuhkan **username + password**. Login case-insensitive
tentang username (disimpan lowercase otomatis).

| Alur | Endpoint | Mekanisme |
|------|----------|-----------|
| **Admin login** | `POST /api/login` | Session Sanctum (cookie) → `RoleMiddleware` (`role:admin`) → panel admin |
| **Member / Finance login** | `POST /api/finance/login` | Token Sanctum pendek (ability `finance`, TTL `FINANCE_TOKEN_TTL`) tanpa session → `FinanceAuthMiddleware` + `FinanceGuard` → Laporan Keuangan |
| **Logout admin** | `POST /api/logout` | Hancurkan session |
| **Logout finance** | `POST /api/finance/logout` | Revoke token finance (session admin tidak tersentuh) |

### Aturan akun

- **Username** unik, hanya huruf kecil, angka, titik, `_`, atau `-`; otomatis
di-lowercase saat dibuat.
- **Password** minimal 8 karakter, selalu di-hash (bcrypt) — tidak pernah
disimpan plaintext, tidak pernah dikembalikan API, tidak tampil di UI.
- Akun **member** dibuat / di-reset password / dihapus oleh admin melalui
**Dashboard Admin → Member** (`/admin/member`).
  - Hapus member → semua token Sanctum akun tersebut di-revoke (sesi lama mati).
  - Reset password → token lama ikut di-revoke (member harus login ulang).
  - Admin tidak bisa menghapus dirinya sendiri atau akun admin lain.

### Email kontak gereja ≠ email akun

Email yang dikelola di **Dashboard Admin → Informasi Gereja** adalah informasi
kontak publik (tabel `informasi_gereja`) — **tidak** ada hubungannya dengan
login/akun. Kolom `email` pada tabel `users` sudah dihapus.

## Migrasi Akun Lama (email → username)

Jika project pernah berjalan dengan login berbasis email, akun lama (mis.
admin `admin@dscmbatu.org`) belum punya `username`. Migration
`2026_08_10_000002_remove_email_from_users_table` menangani ini secara otomatis:

1. **Backup database** terlebih dahulu.
2. Jalankan migration:

   ```bash
   cd backend
   php artisan migrate
   ```

   Migration akan:
   - Mengisi `username` dari `email` untuk akun yang belum punya username
     (contoh: `admin@dscmbatu.org` → `admin`), dengan dedupe otomatis
     (`admin_1`, `admin_2`, …) jika terjadi konflik.
   - Menghapus kolom `email` dan `email_verified_at` dari tabel `users`;
     `username` menjadi NOT NULL.
3. Pastikan akun admin ada:

   ```bash
   php artisan db:seed --class=DatabaseSeeder
   ```

4. **Verifikasi**: login admin dengan **username** (`admin`) + password lama
   (`ADMIN_PASSWORD` yang sama). Login memakai email tidak lagi tersedia.

## Teknologi

| Stack | Tech |
|-------|------|
| Frontend | React 19, Vite, TypeScript, Tailwind CSS 4, Framer Motion, Recharts |
| Backend | Laravel 13, Sanctum, MySQL |
| Auth | Sanctum SPA — session admin (cookie) + token finance pendek (ability `finance`); login berbasis **username** |

## Build & Test

```bash
cd frontend
npm run build       # Production build (dist/ → index.html + admin.html)
npm run dev         # Dev server (publik di /, admin di /admin.html)
npx tsc            # TypeScript check
npx oxlint         # Lint
```

> 🖼 **Ganti foto hero landing:** lihat [`frontend/HERO.md`](./frontend/HERO.md) — file yang diganti, cara generate varian AVIF/WebP, dan tips foto.

## Arsitektur Dua SPA (keputusan 2026-08-04)

Sesuai keputusan klien: **web publik dan panel admin adalah dua SPA terpisah**
— admin dashboard akan di-deploy di domain berbeda (`admin.domain.com`),
web publik di `domain.com`. Satu repo, dua entry Vite:

| Entry | File | Rute | Domain produksi |
|-------|------|------|-----------------|
| Publik | `index.html` → `src/App.tsx` | `/`, `/jadwal`, `/laporan-keuangan`, ... | `domain.com` |
| Admin | `admin.html` → `src/AdminApp.tsx` | `/login`, `/admin/*` | `admin.domain.com` |

> 📦 **Deployment produksi (Hostinger):** lihat [`DEPLOYMENT.md`](./DEPLOYMENT.md) — arsitektur deploy, template `.env` production, CORS/Sanctum, dan langkah upload.

### Di development (satu origin localhost:5173)

- Web publik: `http://localhost:5173/`
- Panel admin: `http://localhost:5173/admin.html` (basename `/admin.html` otomatis)

### Isolasi session (pisah total)

- Login admin HANYA valid di panel admin. Isolasi dijaga oleh
  `SANCTUM_STATEFUL_DOMAINS` yang **hanya** berisi domain admin: request dari
  web publik tidak pernah diperlakukan stateful oleh Sanctum, jadi session
  admin tidak berlaku di sana.
- `SESSION_DOMAIN` **harus** `.domain.com` bila API di subdomain terpisah
  (`api.domain.com`): cookie `XSRF-TOKEN` dipasang oleh host API dan harus bisa
  dibaca JavaScript di `admin.domain.com`. Jika dikosongkan (cookie per-host),
  login admin gagal dengan "CSRF token mismatch" (419). Lihat `DEPLOYMENT.md`.
- Web publik TIDAK punya AuthProvider / `/login` / `/admin/*` sama sekali.
- Halaman laporan keuangan di web publik memakai **token finance pendek**
  (`/api/finance/login`, TTL `FINANCE_TOKEN_TTL`) — terpisah dari session admin.
- Preview laporan keuangan di landing page **selalu terkunci** (tidak fetch data).

### Checklist konfigurasi produksi

```bash
# backend/.env (production)
APP_ENV=production
APP_URL=https://api.domain.com           # URL backend API
SANCTUM_STATEFUL_DOMAINS=admin.domain.com  # HANYA admin (isolasi session)
SESSION_DOMAIN=.domain.com               # wajib diawali titik (API beda subdomain)
SESSION_SECURE_COOKIE=true
SESSION_LIFETIME=30
FINANCE_TOKEN_TTL=30

# CORS (backend/config/cors.php atau env yang mengatur allowed_origins)
# origin yang diizinkan: https://domain.com dan https://admin.domain.com
```

### Build dua entry (produksi)

Satu repo, dua entry Vite — keduanya diproduksi oleh satu `npm run build`
(di folder `dist/`):

| Entry | Output build | Deploy ke |
|-------|-------------|-----------|
| Web publik | `dist/index.html` + `dist/assets/*` | `domain.com` |
| Panel admin | `dist/admin.html` + `dist/assets/*` | `admin.domain.com` |

```bash
# CUKUP SATU build — env di-bake ke kedua bundle sekaligus.
npm run build

# Dengan VITE_PUBLIC_SITE_URL (disarankan sebelum deploy produksi):
VITE_PUBLIC_SITE_URL=https://domain.com npm run build
```

> `VITE_PUBLIC_SITE_URL` dipakai untuk link "Lihat Website" (sidebar admin)
> dan "Kembali ke Beranda" (halaman login) agar mengarah ke web publik.
> Hanya SPA admin yang membacanya (web publik memakai origin sendiri),
> jadi satu build sudah cukup untuk kedua domain. Jika tidak di-set saat
> build produksi, akan muncul warning dan link mengarah ke origin admin.
> Salin `frontend/.env.example` ke `.env` untuk dokumentasi selengkapnya.

Deploy: unggah `dist/index.html` + aset ke web publik; `dist/admin.html` +
aset ke admin subdomain (pastikan host melayani `admin.html` sebagai
`index`/root). Setiap subdomain butuh rewrite SPA (semua path → index).

## Catatan

- Project berjalan **murni lokal** (localhost:5173 ↔ localhost:8000 via proxy Vite).
- Dua entry diproduksi oleh satu `npm run build`; deploy ke masing-masing domain.
- Bila perlu penyesuaian deployment lebih detail, dokumentasikan terpisah.
