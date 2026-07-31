# Gereja Web — DSCM Batu

Website resmi Gereja DSCM Batu — sistem informasi gereja dengan arsitektur multi-subdomain.

## Arsitektur

```
domain.com (public)          admin.domain.com (admin)
      │                              │
 React SPA + Vite              React SPA + Vite
      │                              │
      └──────────┬───────────────────┘
                 │
       Laravel 13 API (same backend)
       Sanctum stateful cookie-based auth
                 │
              MySQL
```

- **Public**: Landing page, jadwal ibadah, berita, galeri, komisi, bidang, laporan keuangan (login)
- **Admin**: Dashboard CRUD — hanya via subdomain admin
- **API**: REST JSON — backend Laravel melayani kedua subdomain

## Setup Lokal

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env — sesuaikan DB_DATABASE, DB_USERNAME, DB_PASSWORD
php artisan key:generate
php artisan migrate --seed
php artisan serve
# → http://localhost:8000
```

### Frontend

```bash
cd frontend
cp .env.example .env
# VITE_ADMIN_URL dan VITE_PUBLIC_URL sudah default ke localhost:5173
npm install
npm run dev
# → http://localhost:5173
```

## Akses

| Role | Kredensial    | Akses                         |
|------|---------------|-------------------------------|
| Guest| —             | Semua halaman publik          |
| Admin| `admin@dscmbatu.org` / `admin123` | `/login` → `/admin/dashboard` |

> Di development (`localhost:5173`), rute admin bisa diakses via `/login` dan `/admin/*`.
> Di production, `admin.domain.com` untuk rute admin, `domain.com` untuk publik.

## Teknologi

| Stack | Tech |
|-------|------|
| Frontend | React 19, Vite 6, TypeScript 6, Tailwind CSS 4, Framer Motion, Recharts |
| Backend  | Laravel 13, Sanctum, MySQL |
| Auth     | Sanctum SPA (cookie-based session) |

## Autentikasi

- **Hanya** halaman Laporan Keuangan yang butuh login (via modal `FinanceGuard`)
- **Admin** diakses via subdomain terpisah (`admin.domain.com`)
- Session laporan keuangan: otomatis logout saat pindah halaman
- Role: hanya **Guest** + **Admin** (tidak ada Member)

## Struktur Database

26 tabel aktif — 4 tabel sisa development sudah dihapus via migration cleanup.

## Build & Test

```bash
cd frontend
npm run build       # Production build
npm run dev         # Dev server
npx tsc --noEmit    # TypeScript check
```
