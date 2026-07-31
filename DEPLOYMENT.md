# 🚀 Deployment Guide — Gereja DSCM Batu

## Architecture

```
Public (domain.com)            Admin (admin.domain.com)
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

- **Public Website**: `https://domain.com` — landing page & halaman publik
- **Admin Dashboard**: `https://admin.domain.com` — halaman CRUD admin
- **Backend API**: Satu Laravel backend yang melayani kedua subdomain
- **Auth**: Sanctum stateful (cookie-based) — masing-masing subdomain punya session TERPISAH
- **Frontend**: Build sekali, deploy ke 2 lokasi (deteksi subdomain otomatis di runtime)

### Flow Session

| Subdomain | Session Cookie | Scope |
|-----------|---------------|-------|
| `domain.com` | `gereja-dscm-batu-session` | `domain.com` saja |
| `admin.domain.com` | `gereja-dscm-batu-session` | `admin.domain.com` saja |

> Cookie domain default = exact host (karena `SESSION_DOMAIN` kosong/null).
> Jadi public dan admin punya session TERPISAH secara otomatis.

### CORS

Backend mengizinkan kedua origin:
- `FRONTEND_URL` → `https://domain.com`
- `ADMIN_URL` → `https://admin.domain.com`

---

## Quick Start — Local Development

```bash
# Backend
cd backend
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve

# Frontend (terminal terpisah)
cd frontend
cp .env.example .env
npm install
npm run dev
```

> Di development (`localhost:5173`), aplikasi menampilkan SEMUA rute
> (public + admin) karena `isAdminDomain()` return `false` saat dev.

---

## Deployment Options

### Option 1: Hostinger (Recommended)

Backend + Frontend di satu hosting dengan subdomain terpisah.

**Struktur folder di Hostinger:**
```
public_html/           → https://domain.com
├── assets/            (frontend build — public)
├── index.html         (SPA entry — public)
├── .htaccess          (SPA rewrite + api bypass)
└── api/               (Laravel backend)
    ├── public/        (Document root untuk subdomain api.)
    ├── app/
    ├── config/
    └── ...

admin/                 → https://admin.domain.com
├── assets/            (frontend build — same as public)
├── index.html         (SPA entry — admin app)
└── .htaccess          (SPA rewrite)
```

**Deploy via script:**
```bash
chmod +x deploy-hostinger.sh
./deploy-hostinger.sh
# Upload folder deploy-hostinger/ ke Hostinger
```

**Atau manual:**
1. Build frontend: `cd frontend && npm run build`
2. Upload `frontend/dist/` ke `public_html/` dan `admin/`
3. Upload backend ke `public_html/api/`
4. SSH → `cd public_html/api && composer install --no-dev && php artisan migrate --force`
5. Set subdomain `admin.domain.com` → folder `admin/`

### Option 2: Vercel + Render (separate hosting)

- **Public Frontend** → Vercel (`domain.com`)
- **Admin Frontend** → Vercel (`admin.domain.com`)
- **Backend** → Render (`api.domain.com`)

See detailed guide below.

---

## Backend — Deploy ke Render

### Prerequisites

- Render account
- MySQL database (Render MySQL, Aiven, or PlanetScale)

### 1. Environment Variables

Set these in Render Dashboard → Environment:

| Variable | Value | Keterangan |
|----------|-------|------------|
| `APP_ENV` | `production` | |
| `APP_DEBUG` | `false` | |
| `APP_URL` | `https://api.dscmbatu.org` | Domain backend |
| `APP_KEY` | *(generate)* | `php artisan key:generate` lalu copy |
| `DB_CONNECTION` | `mysql` | |
| `DB_HOST` | *(from MySQL provider)* | |
| `DB_PORT` | `3306` | |
| `DB_DATABASE` | *(database name)* | |
| `DB_USERNAME` | *(database user)* | |
| `DB_PASSWORD` | *(database password)* | |
| `FRONTEND_URL` | `https://dscmbatu.org` | Domain frontend publik |
| `ADMIN_URL` | `https://admin.dscmbatu.org` | Domain frontend admin |
| `SANCTUM_STATEFUL_DOMAINS` | `.dscmbatu.org` | Dot prefix untuk wildcard subdomain |
| `SESSION_DOMAIN` | *(kosongkan)* | Harus KOSONG agar public & admin punya session terpisah |
| `SESSION_DRIVER` | `database` | |
| `SESSION_SECURE_COOKIE` | `true` | |
| `SESSION_SAME_SITE` | `lax` | `none` jika beda domain |
| `CACHE_STORE` | `database` | |
| `QUEUE_CONNECTION` | `database` | |
| `FILESYSTEM_DISK` | `local` | |
| `ADMIN_PASSWORD` | *(strong password)* | Password untuk akun admin seeder |

### 2. Build & Start Commands

**Build Command** (Render):
```bash
composer install --no-dev --optimize-autoloader
```

**Start Command** (Render):
```bash
php artisan key:generate --force && \
php artisan migrate --force && \
php artisan config:cache && \
php artisan route:cache && \
php artisan storage:link && \
php artisan db:seed --class=DatabaseSeeder --force && \
php artisan serve --host=0.0.0.0 --port=$PORT
```

> **Note**: Gunakan `start.sh` jika prefer script langsung (sudah include semua langkah di atas).
>
> **⚠️ Jangan gunakan `php artisan optimize`**: Karena proyek ini API-only (tanpa Blade views),
> `views:cache` dalam `optimize` akan gagal. Gunakan `config:cache` + `route:cache` secara terpisah.

### 3. After Deploy — Verify

```bash
# Test API
curl https://api.dscmbatu.org/api/informasi-gereja

# Test login (should return 200 + CSRF cookie)
curl -I https://api.dscmbatu.org/sanctum/csrf-cookie
```

---

## Backend — Deploy ke Hostinger (Shared Hosting)

### Prerequisites

- Hostinger shared hosting dengan PHP 8.3+ dan MySQL
- Akses cPanel atau SSH
- Domain untuk backend (misal: `api.dscmbatu.org`) atau subdomain

### 1. Upload via cPanel

1. **Backend**:
   - Buat subdomain `api.dscmbatu.org` → arahkan ke folder `backend/public/`
   - Upload seluruh folder `backend/` ke Hostinger
     - Bisa via File Manager cPanel atau SSH `rsync`
     - Pastikan folder tujuan adalah root subdomain (biasanya `public_html/api/` atau subdomain folder)

2. **Frontend**:
   - Build: `cd frontend && npm install && npm run build`
   - Upload isi `frontend/dist/` ke folder utama domain (misal: `public_html/`)
   - Atau deploy ke Vercel (lihat bagian Frontend — Vercel)

### 2. Database

1. Buat database MySQL via cPanel → **MySQL Databases**
2. Import database dari file `.sql` (jika ada) atau jalankan migration via SSH
3. Catat: DB name, username, password, host

### 3. Environment (.env)

```bash
# Copy template
cp .env.example .env

# Generate APP_KEY
php artisan key:generate

# Edit .env — sesuaikan dengan credentials Hostinger:
#   DB_DATABASE, DB_USERNAME, DB_PASSWORD, DB_HOST
#   APP_URL=https://api.dscmbatu.org
#   FRONTEND_URL=https://dscmbatu.org
#   SANCTUM_STATEFUL_DOMAINS=dscmbatu.org,api.dscmbatu.org
#   SESSION_DOMAIN=.dscmbatu.org
#   ADMIN_PASSWORD=your_secure_password
```

### 4. Migration & Setup (via SSH)

```bash
# SSH ke Hostinger, masuk ke folder backend
cd backend

# Run migrations
php artisan migrate --force

# Storage link (symlink)
php artisan storage:link

# Seeder (admin account)
php artisan db:seed --class=DatabaseSeeder --force

# Cache
php artisan config:cache
php artisan route:cache

# Hapus file cache stale (jika ada)
rm -f bootstrap/cache/config.php
```

> **Catatan**: Hostinger menggunakan PHP-FPM + nginx/Apache, jadi `php artisan serve`
> TIDAK diperlukan. Pastikan Document Root/Subdomain mengarah ke folder `backend/public/`.

### 5. Storage di Hostinger

✅ **Keuntungan**: Hostinger punya persistent storage — file upload tidak hilang
seperti di Render. Cukup jalankan `php artisan storage:link` sekali.

### 6. Verify

```bash
curl https://api.dscmbatu.org/api/informasi-gereja
curl -I https://api.dscmbatu.org/sanctum/csrf-cookie
```

---

## Frontend — Deploy ke Vercel

### 1. Environment Variable

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | `https://api.dscmbatu.org/api` |

### 2. Build Settings (Vercel)

| Setting | Value |
|---------|-------|
| **Framework** | Vite |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Install Command** | `npm install` |

### 4. Hero Image — Statis (di source code)

Branding (logo, nama gereja, latar Hero) bersifat **statis**, bukan CMS.

Untuk mengubah gambar latar Hero saat deploy:
1. Ganti file `frontend/public/assets/hero.png`
2. Build ulang: `npm run build`
3. Deploy `dist/`

> Jika file tidak ada, Hero otomatis fallback ke gradient gelap-gold (tanpa gambar).

---

## Storage — Images

### How Image Upload Works

1. Frontend sends file via `FormData` to Laravel API
2. Laravel stores file: `$path = $request->file('image')->store('gallery', 'public')`
3. File saved to: `storage/app/public/gallery/...`
4. Symlink: `public/storage` → `storage/app/public`
5. Accessor converts path to URL: `Storage::url($path)` → `https://api.dscmbatu.org/storage/gallery/...`
6. Frontend receives the full URL and renders `<img>` directly

### Verify Storage Link

```bash
# Check if symlink exists
ls -la public/storage

# If missing, create it
php artisan storage:link

# In Render, this runs automatically on every deploy via start command
```

> **⚠️ Render**: Render's ephemeral filesystem means uploaded images will be lost on restart.
> Untuk Render, configure `FILESYSTEM_DISK=s3` dan gunakan AWS S3 / DigitalOcean Spaces.
>
> **✅ Hostinger**: Persistent storage — upload aman, `storage:link` cukup dijalankan sekali.

---

## Troubleshooting

### 🔴 Login Tidak Bekerja (401 after login)

**Penyebab**: Session cookie tidak terkirim karena CORS/Sanctum mismatch.

**Periksa**:
1. `FRONTEND_URL` di backend .env → harus SAMA dengan URL frontend (tanpa trailing slash)
2. `SANCTUM_STATEFUL_DOMAINS` → harus include frontend domain
3. `SESSION_DOMAIN` → jika frontend dan backend beda domain, kosongkan (null)
4. `SESSION_SAME_SITE` → `none` jika frontend ≠ backend domain
5. `SESSION_SECURE_COOKIE` → `true` untuk HTTPS

**Debug**:
```javascript
// Di browser console, cek cookie dikirim:
document.cookie.includes('dscm')
// Cek header response Sanctum:
fetch('https://api.dscmbatu.org/sanctum/csrf-cookie', {
  credentials: 'include'
})
```

### 🔴 CORS Error (Blocked by CORS policy)

**Penyebab**: Backend tidak mengizinkan origin frontend.

**Periksa**:
1. `FRONTEND_URL` di .env → URL frontend HARUS tercantum di `config/cors.php`
2. `supports_credentials` → harus `true`

### 🔴 Upload Gambar Gagal (500 / 413)

**Penyebab**: File terlalu besar atau storage tidak writable.

**Solusi**:
1. File maksimal 5MB (sudah divalidasi frontend + backend)
2. Pastikan `storage/app/public/` writable
3. Pastikan `php artisan storage:link` sudah dijalankan
4. Untuk production, gunakan S3: `FILESYSTEM_DISK=s3`

### 🔴 419 Page Expired / CSRF Token Mismatch

**Penyebab**: Sanctum CSRF token tidak ada.

**Solusi**:
1. Frontend harus panggil `GET /sanctum/csrf-cookie` SEBELUM POST/PUT/DELETE
2. Kode sudah handle otomatis di `AuthContext.tsx`
3. Pastikan cookie domain cocok

### 🔴 Route Cache Error (ArtikelController not found)

**Penyebab**: Cache lama masih menyimpan referensi controller yang sudah dihapus.

**Solusi**:
```bash
php artisan route:clear
php artisan optimize
```

> Ini sudah dijalankan otomatis di start command.

---

## Quick Reference — Commands

```bash
# === Backend ===

# Install dependencies
composer install --no-dev --optimize-autoloader

# Generate APP_KEY
php artisan key:generate

# Run migrations (from scratch)
php artisan migrate --force

# Create storage symlink
php artisan storage:link

# Run seeder (admin account)
php artisan db:seed --class=DatabaseSeeder --force

# Clear all cache
php artisan optimize:clear

# Optimize (route, config, view cache)
php artisan optimize

# === Frontend ===

# Install dependencies
npm install

# Build for production
npm run build

# === Full Deploy Sequence (Backend) ===

composer install --no-dev --optimize-autoloader && \
php artisan migrate --force && \
php artisan storage:link && \
php artisan db:seed --class=DatabaseSeeder --force && \
php artisan optimize
```

---

## Environment Variables Checklist

| Variable | Backend .env | Vercel | Wajib |
|----------|:-----------:|:------:|:-----:|
| `APP_KEY` | ✅ | — | ✅ |
| `APP_URL` | ✅ | — | ✅ |
| `DB_*` | ✅ | — | ✅ |
| `FRONTEND_URL` | ✅ | — | ✅ |
| `ADMIN_URL` | ✅ | — | ✅ |
| `SANCTUM_STATEFUL_DOMAINS` | ✅ | — | ✅ |
| `SESSION_DOMAIN` | ✅ (kosong) | — | ✅ |
| `SESSION_SECURE_COOKIE` | ✅ | — | ✅ |
| `ADMIN_PASSWORD` | ✅ | — | ✅ |
| `VITE_API_URL` | — | ✅ | ✅ |

---

## Post-Deployment Checklist

- [ ] `https://api.dscmbatu.org/api/informasi-gereja` → returns JSON ✅
- [ ] `https://dscmbatu.org` → landing page loads ✅
- [ ] Login admin → redirect ke `/admin/dashboard` ✅
- [ ] Session login bekerja (cek cookie) ✅
- [ ] CRUD Berita/Galeri/Jadwal/Komisi → semua bekerja ✅
- [ ] Upload gambar → file tersimpan ✅
- [ ] Halaman publik (jadwal, berita, galeri) → data muncul ✅
- [ ] Isi data Informasi Gereja di admin ✅
