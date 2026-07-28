# 🚀 Deployment Guide — Gereja DSCM Batu

## Architecture

```
Frontend (Vercel)            Backend (Render)
  dscmbatu.org  ────CORS───>  api.dscmbatu.org
       │                            │
  React SPA + Vite             Laravel 13 API
  Cookie-based auth            Sanctum (stateful)
       │                            │
  VITE_API_URL                     MySQL
  /api/* ───────────────────>  /api/*
```

- **Frontend**: Vercel — Static SPA (React + Vite)
- **Backend**: Render — PHP 8.3 + Laravel 13 + Sanctum
- **Database**: Render MySQL (or any external MySQL)
- **Auth**: Sanctum stateful (cookie-based) — session stored in database

---

## Backend — Deploy ke Render

### Prerequisites

- Render account (or any PHP 8.3+ host)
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
| `FRONTEND_URL` | `https://dscmbatu.org` | Domain frontend |
| `SANCTUM_STATEFUL_DOMAINS` | `dscmbatu.org,api.dscmbatu.org` | |
| `SESSION_DOMAIN` | `.dscmbatu.org` | Dot prefix untuk subdomain |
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
php artisan migrate --force && \
php artisan storage:link && \
php artisan db:seed --class=DatabaseSeeder --force && \
php artisan optimize && \
php artisan serve --host=0.0.0.0 --port=$PORT
```

> **Note**: If using Render's free tier, you might need a `start.sh` script instead.
>
> **Views cache note**: `php artisan optimize` will fail on views:cache because this is an
> API-only backend (no Blade views). Config, events, and route caching all succeed.
> This is expected and harmless — the important caches (config, routes, events) work correctly.

### 3. After Deploy — Verify

```bash
# Test API
curl https://api.dscmbatu.org/api/pengaturan-website

# Test login (should return 200 + CSRF cookie)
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

### 3. `vercel.json` (already exists)

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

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

> **Important**: Render's ephemeral filesystem means uploaded images will be lost on restart.
> For production, configure `FILESYSTEM_DISK=s3` and use AWS S3 / DigitalOcean Spaces.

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
| `SANCTUM_STATEFUL_DOMAINS` | ✅ | — | ✅ |
| `SESSION_DOMAIN` | ✅ | — | ✅ |
| `SESSION_SECURE_COOKIE` | ✅ | — | ✅ |
| `ADMIN_PASSWORD` | ✅ | — | ✅ |
| `VITE_API_URL` | — | ✅ | ✅ |

---

## Post-Deployment Checklist

- [ ] `https://api.dscmbatu.org/api/pengaturan-website` → returns JSON ✅
- [ ] `https://dscmbatu.org` → landing page loads ✅
- [ ] Login admin → redirect ke `/admin/dashboard` ✅
- [ ] Login member → redirect ke `/` ✅
- [ ] CRUD Berita/Galeri/Jadwal/Komisi → semua bekerja ✅
- [ ] Upload gambar → file tersimpan ✅
- [ ] Halaman publik (jadwal, berita, galeri) → data muncul ✅
- [ ] Isi data Pengaturan Website di admin ✅
