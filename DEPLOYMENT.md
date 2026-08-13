# Deployment — Hostinger (Gereja Web)

Panduan deploy production ke Hostinger. Project terdiri dari **2 bagian terpisah**:

| Bagian | Teknologi | Cara jalan di server |
|---|---|---|
| **Backend API** | Laravel 13 (PHP 8.3+), MySQL, Sanctum | PHP dijalankan server — document root = `backend/public/` |
| **Frontend** | React 19 + Vite 8 (2 SPA statis dalam 1 build) | Di-build **sebelum upload** (server tidak perlu Node.js) |

Frontend TIDAK di-render oleh Laravel (API-only, tanpa blade). Di production, SPA
berbicara ke API secara **cross-origin** (CORS + Sanctum stateful domain).

---

## 1. Arsitektur Target

```
Browser
 ├─ https://gereja.example.com   → web publik  (dist/index.html, statis)
 ├─ https://admin.example.com    → panel admin (dist/admin.html → index.html, statis)
 └─ https://api.example.com      → Laravel API (document root = backend/public/)
        │  /api/*            → endpoint JSON
        │  /sanctum/csrf-cookie → cookie CSRF Sanctum
        └─ /storage/*        → file upload (symlink storage:link)
```

Semua subdomain memakai **satu build** `frontend/dist/` (berisi `index.html`,
`admin.html`, dan `assets/`).

---

## 2. Persyaratan Server (Hostinger)

| Item | Persyaratan |
|---|---|
| **PHP** | 8.3 atau lebih baru (hPanel → Website → Advanced → PHP Configuration) |
| **PHP extensions** | `ctype`, `curl`, `dom`, `fileinfo`, `filter`, `hash`, `mbstring`, `openssl`, `pcre`, `pdo`, `pdo_mysql`, `session`, `tokenizer`, `xml` |
| **MySQL** | 5.7+ / 8.x (Hostinger default) — dibuat via hPanel → Databases |
| **Node.js** | **TIDAK diperlukan di server** — build frontend dilakukan lokal/CI lalu upload `dist/` |
| **SSH** | Disarankan (Hostinger hPanel → Advanced → SSH Access) untuk `artisan` & `storage:link` |
| **HTTPS** | Aktifkan SSL gratis Let's Encrypt per subdomain di hPanel |

> Queue/cron **tidak diperlukan**: aplikasi tidak memakai job antrian maupun
> scheduled command. `QUEUE_CONNECTION=database` & `CACHE_STORE=database` aman.

---

## 3. Persiapan di Lokal (sebelum upload)

### 3.1 Build frontend production

```bash
cd frontend

# SATU build untuk keduanya (Vite meng-inline env saat build ke dalam bundle
# yang dipakai index.html DAN admin.html sekaligus)
VITE_API_BASE_URL=https://api.example.com \
VITE_PUBLIC_SITE_URL=https://gereja.example.com \
npm run build
```

Catatan:
- `VITE_API_BASE_URL` — origin backend (wajib untuk produksi cross-origin;
  memengaruhi semua request API + URL gambar `/storage`).
- `VITE_PUBLIC_SITE_URL` — dipakai link "Lihat Website"/"Kembali ke Beranda"
  pada panel admin (hanya relevan untuk bundle admin).
- Hasil: folder `frontend/dist/` (statis, aman di-upload apa adanya).

> ⚠️ **Panel admin membutuhkan document root sendiri** (subdomain). Di
> production, SPA admin memakai React Router basename `/` — jika `admin.html`
> disajikan di bawah path (`domain.com/admin.html`), rute admin (`/login`,
> `/admin/dashboard`) tidak akan cocok dan jatuh ke halaman 404. Admin HARUS
> dilayani dari root subdomain (mis. `admin.example.com` → `admin.html`
> di-rename jadi `index.html`).

### 3.2 Arsip backend

Pastikan `backend/` bersih dari artefak lokal: `vendor/`, `.env`, `storage/logs/*`
(tidak ikut upload). Jika memakai git, `composer.lock` ikut ter-upload (wajib).

### 3.3 Branding statis — hero, logo & favicon (bisa diganti klien di server)

Setelah deploy, **klien TIDAK butuh source code/developer** untuk mengganti
branding — cukup File Manager di hPanel Hostinger (timpa file, nama harus
tetap sama):

| Item | File sumber (lokal) | File di server | Cara ganti klien |
|---|---|---|---|
| **Foto hero (landing)** | `frontend/public/assets/hero.png` | `public_html/assets/hero.png` | Upload/timpa 1 file |
| **Logo navbar/footer/admin** | `frontend/public/assets/logo.png` | `public_html/assets/logo.png` **dan** folder subdomain admin (`admin…/assets/logo.png`) | Upload/timpa di **2 folder** |
| **Favicon (tab browser)** | `frontend/public/favicon.png` *(otomatis dari logo)* | `public_html/favicon.png` | Upload/timpa 1 file |

Semua referensi memakai **path statis** (`/assets/hero.png`, `/assets/logo.png`,
`/favicon.png`) — sudah **tanpa varian AVIF/WebP**, jadi satu file saja yang
perlu ditimpa. Setelah timpa: hard-refresh browser (`Ctrl+Shift+R`) karena
browser meng-cache gambar/favicon dengan kuat.

> ⚠️ **Logo ada di 2 tempat!** Karena `dist/` di-upload ke web publik DAN ke
> subdomain admin (masing-masing punya folder `assets/` sendiri), logo yang
tampil di panel admin adalah **salinan terpisah** dari yang di website.
> Ganti `assets/logo.png` di **kedua** folder — jika hanya satu, salah satu
> sisi tetap menampilkan logo lama.

Tips agar tetap ringan: foto hero maks **1920×1080 px & < 1 MB** (kompres
dulu), logo PNG **latar transparan**.

**Di sisi developer (SEBELUM build) — logo & favicon otomatis dioptimasi:**

Logo dan ikon tab diambil dari **SATU file sumber**: `frontend/public/assets/logo.png`.
Cukup timpa file itu dengan logo baru (mis. dari `icon.png` — rename jadi
`logo.png`), lalu build:

```bash
cd frontend
npm run optimize:logo   # resize logo max 512px (in place) + buat favicon.png 192px
npm run build           # prebuild otomatis menjalankan optimize:hero + optimize:logo
```

Hasilnya: `assets/logo.png` (navbar/footer/admin) dan `favicon.png` (tab
browser) ter-generate otomatis dari satu file — tidak perlu menyiapkan favicon
tersendiri, dan logo tidak lagi tampil kecil/buram.

Detail panduan hero: [`frontend/HERO.md`](./frontend/HERO.md).

---

## 4. Upload ke Hostinger (hPanel / FTP)

```
Hostinger
├── public_html/            ← domain utama: web publik
│     ├── index.html
│     ├── admin.html
│     └── assets/…
├── admin.example.com/      ← (bila pakai subdomain admin)
│     ├── index.html        ← rename dari admin.html
│     └── assets/…
└── api/                    ← Laravel backend (di luar document root bila bisa)
      ├── app/  bootstrap/  config/  database/  public/  routes/  storage/ …
      ├── artisan
      └── composer.json / composer.lock
```

Langkah:
1. **Buat subdomain** (jika dipakai): hPanel → Websites → Subdomains:
   `admin.example.com` → document root `admin.example.com/`;
   `api.example.com` → document root diarahkan ke `api/public`.
2. **Upload web publik**: isi `frontend/dist/` ke `public_html/`.
3. **Upload admin** (jika subdomain terpisah): isi `frontend/dist/` ke folder
   admin, lalu **rename `admin.html` → `index.html`** (SPA admin memakai
   basename `/` di production — harus dilayani sebagai root subdomain).
4. **Upload backend** ke folder `api/` (atau di mana pun di luar document root).

> Keamanan: jangan pernah meletakkan `.env`, `vendor/`, atau `storage/` di dalam
> document root publik.

---

## 5. Setup Backend di Server

```bash
cd api

# 1. Install dependency (tanpa dev)
composer install --no-dev --optimize-autoloader

# 2. Environment
cp .env.example .env
#   lalu isi — lihat template di bawah
#   (atau upload .env yang sudah disiapkan, JANGAN commit ke git)

# 3. Kunci aplikasi
php artisan key:generate

# 4. Migration — aman (tidak ada migrate:fresh)
php artisan migrate --force

# 5. Akun admin awal (sekali saja; aman dijalankan ulang — firstOrCreate)
ADMIN_PASSWORD='password_super_kuat_panjang' php artisan db:seed --force

# 6. Symlink storage (file upload publik)
php artisan storage:link

# 7. Cache production
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

### Template `.env` production (backend)

```env
APP_NAME="Gereja Web"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.example.com
APP_KEY=                    # hasil php artisan key:generate --show

APP_LOCALE=id
APP_FALLBACK_LOCALE=id
APP_FAKER_LOCALE=id_ID

LOG_CHANNEL=stack
LOG_LEVEL=warning

DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=u123456_gereja
DB_USERNAME=u123456_admin
DB_PASSWORD=password_db_yang_kuat

# ── CORS & Sanctum (WAJIB untuk SPA cross-origin) ──
# Origin web publik + admin, dipisah koma, tanpa spasi.
CORS_ALLOWED_ORIGINS=https://gereja.example.com,https://admin.example.com
SANCTUM_STATEFUL_DOMAINS=admin.example.com
SESSION_DOMAIN=.example.com
SESSION_SECURE_COOKIE=true

SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_ENCRYPT=false

FINANCE_TOKEN_TTL=60

QUEUE_CONNECTION=database
CACHE_STORE=database
FILESYSTEM_DISK=public

MAIL_MAILER=log
```

Penjelasan kunci:
- `CORS_ALLOWED_ORIGINS` — origin SPA yang boleh memanggil API
  (config `config/cors.php` sudah membaca env ini).
- `SANCTUM_STATEFUL_DOMAINS` — host yang menerima cookie session Sanctum
  (origin panel admin — tempat admin login).
- `SESSION_DOMAIN=.example.com` — cookie session berlaku lintas subdomain
  (api.example.com yang meng-set, dibaca admin.example.com).
- `SESSION_SECURE_COOKIE=true` — cookie hanya lewat HTTPS.

---

## 6. Struktur Upload Storage (file gambar)

Gambar (galeri, berita, pengurus, komisi, bidang) disimpan di
`storage/app/public/{galeri,berita,...}` dan dilayani via `/storage/...`
(symlink `public/storage` → `storage/app/public`).

- `php artisan storage:link` (SSH) membuat symlink.
- **Fallback tanpa SSH**: salin isi `storage/app/public` ke folder
  `api/public/storage` (atau minta dukungan Hostinger membuat symlink).
  > Jika nanti `storage:link` dijalankan setelah fallback ini, hapus dulu
  > folder `api/public/storage` (symlink gagal bila path sudah berupa direktori).

Pastikan folder berikut **writable** (755/775):
- `api/storage` (dan `storage/framework/{cache,sessions,views}`, `storage/logs`)
- `api/bootstrap/cache`

---

## 7. Verifikasi Setelah Deploy

1. **API**: buka `https://api.example.com/up` → `{"status":"ok"}` (route health Laravel).
2. **Web publik**: `https://gereja.example.com` → landing tampil, gambar
   storage load (URL `/storage/...` di origin api, atau absolut dari API).
3. **Admin**: `https://admin.example.com` → login dengan username `admin` +
   password dari seeder → dashboard tampil.
4. **Finance**: `https://gereja.example.com/laporan-keuangan` → login member
   → laporan tampil (token finance terpisah).
5. **CORS/CSRF**: login admin & finance berhasil (cookies cross-origin jalan).

Jika login admin gagal dengan error CSRF/CORS, periksa:
- `CORS_ALLOWED_ORIGINS` & `SANCTUM_STATEFUL_DOMAINS` sudah benar.
- `SESSION_DOMAIN` diawali titik (`.example.com`).
- Setelah ubah `.env`: `php artisan config:clear && php artisan config:cache`.

---

## 8. Update / Upgrade Selanjutnya

```bash
# Backend
cd api
git pull            # atau upload file berubah
composer install --no-dev --optimize-autoloader
php artisan migrate --force        # migration baru (aman, non-destruktif)
php artisan config:cache && php artisan route:cache && php artisan view:cache

# Frontend
cd frontend
VITE_API_BASE_URL=https://api.example.com VITE_PUBLIC_SITE_URL=https://gereja.example.com npm run build
# upload dist/ → public_html (dan folder admin, rename admin.html → index.html)
```

### Catatan update tertentu (history)

**2026-08-12 — Kolom berita `ringkasan` → `isi_berita`**

Kolom isi berita di-rename menjadi `isi_berita`. Prosesnya otomatis lewat
migration pengaman `2026_08_12_000003_rename_ringkasan_to_isi_berita_if_exists_on_beritas_table`:

- **Fresh install** (server baru): `create_beritas_table` sudah membuat kolom
  `isi_berita` langsung — migration pengaman no-op (tidak melakukan apa-apa).
- **Database lama** (sudah ter-deploy): kolom masih `ringkasan` — migration
  pengaman otomatis me-rename saat `php artisan migrate --force` dijalankan.

Tidak perlu SQL manual di server. **Backup database dulu sebelum migrate**
pada database lama (lihat catatan keamanan bagian 9).

Jika update ini sudah pernah dijalankan sebelumnya (kolom sudah `isi_berita`),
migration pengaman tetap aman dijalankan ulang — kondisi di-cek per kolom.

Jangan pernah me-rename/drop kolom `beritas` secara manual di production
jika migration resmi ini tidak ikut ter-deploy, agar tidak ada drift schema.

**2026-08-12 — Galeri: lokasi tampil checkbox + kaitan Komisi/Bidang via pivot + spesifikasi gambar baru**

Update ini mengubah skema `galeri_albums` dan spesifikasi upload gambar.
Semua dilakukan otomatis oleh migration — tidak perlu SQL manual di server.

**A. Skema galeri (migration `2026_08_12_000008_galeri_album_pivot_lokasi_beranda`)**

- Kolom lama `komisi_id` / `bidang_id` (satu kaitan eksklusif) DIHAPUS.
- Kolom `tampil_galeri` DIHAPUS — satu checkbox `tampil_beranda` kini
  mengendalikan Beranda DAN halaman Galeri sekaligus.
- Kaitan Komisi/Bidang berubah menjadi **many-to-many** via tabel pivot
  `galeri_album_komisi` & `galeri_album_bidang` — satu album bisa tampil
  di banyak Komisi/Bidang sekaligus (checkbox di panel admin).
- Migration meng-*backfill* otomatis: data kaitan lama (komisi_id/bidang_id)
  dipindahkan ke pivot; album yang tadinya `tampil_galeri=true` otomatis
  menjadi `tampil_beranda=true`. **Data tidak hilang.**

Cukup jalankan seperti biasa saat update:

```bash
php artisan migrate --force
```

**B. Spesifikasi gambar baru (wajib di sisi frontend & backend)**

Rasio upload diselaraskan dengan kotak tampilan publik agar foto tidak
terpotong lagi di website:

| Modul | Rasio baru | Ukuran rekomendasi |
|---|---|---|
| Foto Komisi & Bidang | `3:4` | 900 × 1200 px (min 600 × 800) |
| Foto Pengurus | `3:4` | 600 × 800 px (min 450 × 600) |
| Thumbnail Berita | `3:2` | 1200 × 800 px (min 900 × 600) |
| Cover Album Galeri | `4:3` | 1600 × 1200 px (min 1200 × 900) |
| Foto Galeri (isi) | bebas rasio | minimal lebar 1200 px |

Safeguard tetap ketat di dua lapis (frontend memblokir, backend menolak)
untuk format, ukuran, resolusi minimal, dan rasio.

> ⚠️ **Foto lama tetap terpotong sampai di-upload ulang.** Gambar yang
> di-upload sebelum update ini (mis. komisi/bidang/pengurus 1:1, cover
> 16:9, berita 2:1) masih tampil terpotong di kotak tampilan baru. Panel
> admin kini menampilkan badge kuning "rasio lama — upload ulang" pada
> kartu Komisi, Bidang, dan Pengurus agar admin tahu foto mana yang perlu
> diganti. Setelah re-upload, badge hilang otomatis.

---

## 9. Catatan Keamanan

- `.env`, `vendor/`, `node_modules/`, `storage/` **tidak pernah** di document root.
- `APP_DEBUG=false` dan `APP_ENV=production` di server.
- `ADMIN_PASSWORD` hanya dipakai saat seeding; jangan simpan di file yang
  ikut ke-upload.
- Update `ADMIN_PASSWORD` di `.env` TIDAK mengubah password admin yang sudah
  ada — gunakan menu Reset Password di panel admin (member) atau
  `php artisan tinker` untuk admin.
- Jalankan migration hanya dari migration resmi — **jangan pernah**
  `migrate:fresh` / `migrate:reset` pada database production (backup dulu).
