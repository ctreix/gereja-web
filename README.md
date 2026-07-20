# Gereja Web - Monorepo

Proyek ini dibagi menjadi dua bagian yang terpisah:
- **`backend/`** — Laravel 13 (Pure REST API + Sanctum)
- **`frontend/`** — React 19 + Vite + TypeScript + Tailwind CSS

---

## Struktur Direktori

```
gereja-web/
├── backend/        # Laravel API (PHP)
└── frontend/       # React SPA (TypeScript)
```

---

## Setup Backend

### Persyaratan
- PHP >= 8.3
- Composer
- MySQL / MariaDB

### Langkah-langkah

```bash
cd backend

# 1. Install dependencies PHP
composer install

# 2. Salin file environment
cp .env.example .env

# 3. Generate application key
php artisan key:generate

# 4. Konfigurasi database di file .env
#    DB_DATABASE=gereja_web
#    DB_USERNAME=root
#    DB_PASSWORD=

# 5. Jalankan migrasi dan seeder
php artisan migrate --seed

# 6. Jalankan server backend (port 8000)
php artisan serve
```

Backend API akan berjalan di: `http://localhost:8000`

---

## Setup Frontend

### Persyaratan
- Node.js >= 18
- npm

### Langkah-langkah

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Jalankan server frontend (port 5173)
npm run dev
```

Frontend akan berjalan di: `http://localhost:5173`

> **Catatan:** Vite sudah dikonfigurasi untuk mem-proxy request `/api/*` dan `/sanctum/*` ke backend `http://localhost:8000`. Jadi **tidak perlu** konfigurasi CORS tambahan saat development lokal.

---

## Endpoint API Backend

| Method | Endpoint | Akses | Deskripsi |
|--------|----------|-------|-----------|
| POST | `/api/register` | Public | Registrasi akun baru |
| POST | `/api/login` | Public | Login |
| POST | `/api/logout` | Auth | Logout |
| GET | `/api/user` | Auth | Info user yang login |
| GET | `/api/jadwal` | Public | Daftar semua jadwal ibadah |
| GET | `/api/jemaat/dashboard` | Anggota | Data dashboard jemaat |
| GET | `/api/jemaat/keuangan` | Anggota | Ringkasan keuangan (tanpa detail) |
| GET | `/api/admin/dashboard` | Admin | Statistik dashboard admin |
| CRUD | `/api/admin/jadwal` | Admin | CRUD Jadwal Ibadah |
| CRUD | `/api/admin/keuangan` | Admin | CRUD Keuangan |
| GET/POST/DELETE | `/api/admin/absensi` | Admin | Manajemen Absensi |

---

## Autentikasi

Proyek ini menggunakan **Laravel Sanctum (Stateful/Cookie-based)** untuk SPA:

1. Frontend memanggil `GET /sanctum/csrf-cookie` untuk mendapatkan CSRF token.
2. Frontend mengirimkan `POST /api/login` dengan email & password.
3. Laravel menyimpan sesi di cookie yang otomatis dikirim pada setiap request.
4. Semua request menggunakan `withCredentials: true` (konfigurasi sudah ada di `frontend/src/lib/api.ts`).

---

## Git Workflow (Tim)

```
main                  → production-ready code
develop               → integration branch
feature/backend-xxx   → cabang fitur tim backend
feature/frontend-xxx  → cabang fitur tim frontend
```

Tim backend bekerja di dalam folder `backend/`, tim frontend di folder `frontend/`.

---

## Deployment

Saat deploy ke satu domain yang sama (misal `gereja.com`):
- Backend Laravel berjalan di root atau subdomain API (misal `api.gereja.com` atau `gereja.com/api`).
- Frontend React di-build dengan `npm run build` dan hasil `/dist` di-serve oleh web server (Nginx/Apache).
- Update `SANCTUM_STATEFUL_DOMAINS` dan `SESSION_DOMAIN` di `backend/.env` sesuai domain produksi.
