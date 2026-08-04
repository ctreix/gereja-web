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
| Admin | admin@dscmbatu.org | `/login` → `/admin/dashboard` |

> Password admin ditentukan oleh `ADMIN_PASSWORD` di `.env`. Jalankan `php artisan db:seed --class=DatabaseSeeder` untuk membuat akun admin.

## Teknologi

| Stack | Tech |
|-------|------|
| Frontend | React 19, Vite, TypeScript, Tailwind CSS 4, Framer Motion, Recharts |
| Backend | Laravel 13, Sanctum, MySQL |
| Auth | Sanctum SPA (cookie-based session) |

## Build & Test

```bash
cd frontend
npm run build       # Production build (dist/ → index.html + admin.html)
npm run dev         # Dev server (publik di /, admin di /admin.html)
npx tsc            # TypeScript check
npx oxlint         # Lint
```

## Arsitektur Dua SPA (keputusan 2026-08-04)

Sesuai keputusan klien: **web publik dan panel admin adalah dua SPA terpisah**
— admin dashboard akan di-deploy di domain berbeda (`admin.domain.com`),
web publik di `domain.com`. Satu repo, dua entry Vite:

| Entry | File | Rute | Domain produksi |
|-------|------|------|-----------------|
| Publik | `index.html` → `src/App.tsx` | `/`, `/jadwal`, `/laporan-keuangan`, ... | `domain.com` |
| Admin | `admin.html` → `src/AdminApp.tsx` | `/login`, `/admin/*` | `admin.domain.com` |

### Di development (satu origin localhost:5173)

- Web publik: `http://localhost:5173/`
- Panel admin: `http://localhost:5173/admin.html` (basename `/admin.html` otomatis)

### Isolasi session (pisah total)

- Login admin HANYA valid di panel admin. Cookie session Sanctum bersifat
  **per-host** (jangan set `SESSION_DOMAIN` ke `.domain.com`), jadi session
  admin TIDAK pernah terkirim ke web publik.
- Web publik TIDAK punya AuthProvider / `/login` / `/admin/*` sama sekali.
- Halaman laporan keuangan di web publik memakai **token finance pendek**
  (`/api/finance/login`, TTL `FINANCE_TOKEN_TTL`) — terpisah dari session admin.
- Preview laporan keuangan di landing page **selalu terkunci** (tidak fetch data).

### Checklist konfigurasi produksi

```bash
# backend/.env (production)
APP_ENV=production
APP_URL=https://api.domain.com           # URL backend API
SANCTUM_STATEFUL_DOMAINS=domain.com,admin.domain.com
SESSION_DOMAIN=                          # KOSONG — wajib, agar cookie per-host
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
