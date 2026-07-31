# AUDIT STRUKTUR ORGANISASI — Gereja DSCM Batu

> **Audit Date:** July 30, 2026
> **Methodology:** Source code analysis (backend + frontend)
> **Tujuan:** Memetakan seluruh entity organisasi, relasi, menu, dan memberikan rekomendasi perbaikan.

---

## 1. STRUKTUR DATA — Entity Organisasi Gereja

### 1.1 Entity Map

```
┌─────────────────────────────────────────────────────────────┐
│                    ENTITY ORGANISASI                         │
├──────────────┬──────────┬──────────┬──────────┬─────────────┤
│   PENGURUS   │  KOMISI  │  BIDANG  │  ANGGOTA │  USER       │
│              │          │          │  BIDANG  │  (Admin)    │
└──────┬───────┴────┬─────┴────┬─────┴────┬──────┴──────┬──────┘
       │            │          │          │             │
       │            │          │          │             │
       ▼            ▼          ▼          ▼             ▼
   tabel:        tabel:     tabel:     tabel:        tabel:
   pengurus      komisis    bidangs    anggota_      users
                                        bidangs
```

### 1.2 Entity: PENGURUS (Tim Pelayanan / Struktur Organisasi)

**Tabel:** `pengurus` (migration: `2026_07_30_000001_create_pengurus_table.php`)
**Model:** `App\Models\Pengurus`
**Controller:** `App\Http\Controllers\PengurusController`
**Frontend:** `AdminPengurusPage` (CRUD) | `About.tsx` (landing) | `StrukturOrganisasiPage`

| Field | Type | Default | Keterangan |
|-------|------|---------|------------|
| `id` | bigint, PK | auto | |
| `nama` | string(255) | required | Nama pengurus |
| `foto` | string(255) | nullable | Path foto (storage/app/public/pengurus/) |
| `jabatan` | string(255) | required | **Free text** — "Pendeta", "Sekretaris", "Bendahara", "Diaken", dll. |
| `kategori` | **enum** | `majelis` | Pilihan: `gembala_sidang`, `majelis`, `komisi` |
| `komisi_id` | FK → `komisis` | nullable | Hanya relevan jika kategori = `komisi` |
| `deskripsi` | text | nullable | |
| `urutan` | tinyint(3) | 0 | Sorting |
| `status` | enum | `publish` | `draft` / `publish` |
| `created_at` | timestamp | |
| `updated_at` | timestamp | |

**Relasi:**
- `belongsTo(Komisi)` — jika pengurus terkait dengan komisi tertentu

**Endpoint:**
| Method | Endpoint | Auth | Keterangan |
|--------|----------|------|------------|
| GET | `/api/pengurus` | Public (hanya publish) | Filter by ?kategori= |
| GET | `/api/pengurus/{id}` | Public (hanya publish) | |
| POST | `/api/admin/pengurus` | Admin | ✅ Upload foto |
| PUT | `/api/admin/pengurus/{id}` | Admin | ✅ Upload foto |
| DELETE | `/api/admin/pengurus/{id}` | Admin | Hapus + file foto |

### 1.3 Entity: KOMISI

**Tabel:** `komisis` (migration: `2026_07_22_071217_create_komisis_table.php`)
**Model:** `App\Models\Komisi`
**Controller:** `App\Http\Controllers\KomisiController`
**Frontend:** `AdminKomisiPage` | `Ministry.tsx` (landing) | `KomisiPage` | `KomisiDetailPage`

| Field | Type | Default | Keterangan |
|-------|------|---------|------------|
| `id` | bigint, PK | auto | |
| `nama` | string(255) | required | "Komisi Anak", "Komisi Pemuda", dll. |
| `icon` | string(50) | nullable | Emoji |
| `foto` | string(255) | nullable | Path foto (storage/app/public/komisi/) |
| `warna` | string(100) | nullable | |
| `border` | string(100) | nullable | |
| `badge` | string(100) | nullable | |
| `deskripsi` | text | nullable | |
| `profil` | text | nullable | Visi & misi |
| `status` | enum | `publish` | `draft` / `publish` |

**Relasi:**
- `hasMany(Pengurus)` — pengurus dengan komisi_id = id komisi

**Endpoint:**
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/komisi` | Public |
| GET | `/api/komisi/{id}` | Public |
| POST | `/api/admin/komisi` | Admin |
| PUT | `/api/admin/komisi/{id}` | Admin |
| DELETE | `/api/admin/komisi/{id}` | Admin |

### 1.4 Entity: BIDANG

**Tabel:** `bidangs` (migration: `2026_07_30_000002_create_bidangs_table.php`)
**Model:** `App\Models\Bidang`
**Controller:** `App\Http\Controllers\BidangController`
**Frontend:** `AdminBidangPage` | `BidangSection.tsx` (landing) | `BidangPage` | `BidangDetailPage`

| Field | Type | Default | Keterangan |
|-------|------|---------|------------|
| `id` | bigint, PK | auto | |
| `nama` | string(255) | required | "Bidang Musik", "Bidang Multimedia", dll. |
| `foto` | string(255) | nullable | Path foto |
| `ketua` | string(255) | required | **Field khusus** — nama ketua bidang |
| `deskripsi` | text | nullable | |
| `icon` | string(50) | nullable | Emoji |
| `warna` | string(100) | nullable | |
| `urutan` | tinyint(3) | 0 | |
| `status` | enum | `publish` | `draft` / `publish` |

**Relasi:**
- `hasMany(AnggotaBidang)` — anggota khusus bidang

**Endpoint:**
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/bidang` | Public |
| GET | `/api/bidang/{id}` | Public (load anggota) |
| POST | `/api/admin/bidang` | Admin |
| PUT | `/api/admin/bidang/{id}` | Admin |
| DELETE | `/api/admin/bidang/{id}` | Admin |

### 1.5 Entity: ANGGOTA BIDANG

**Tabel:** `anggota_bidangs` (migration: `2026_07_30_000003_create_anggota_bidangs_table.php`)
**Model:** `App\Models\AnggotaBidang`
**Controller:** `App\Http\Controllers\AnggotaBidangController`
**Frontend:** `AdminBidangPage` (nested) | `BidangDetailPage` (grid anggota)

| Field | Type | Default | Keterangan |
|-------|------|---------|------------|
| `id` | bigint, PK | auto | |
| `bidang_id` | FK → `bidangs` | required | Cascade on delete |
| `nama` | string(255) | required | |
| `foto` | string(255) | nullable | |
| `jabatan` | string(255) | nullable | "Sekretaris", "Bendahara", dll. |
| `urutan` | tinyint(3) | 0 | |

**Relasi:**
- `belongsTo(Bidang)` — setiap anggota adalah bagian dari satu bidang

### 1.6 Entity: USER (Admin)

**Tabel:** `users` (default Laravel migration)
**Model:** `App\Models\User`
**Controller:** `App\Http\Controllers\Auth\UserController`
**Frontend:** login, sidebar, dashboard

| Field | Type | Default |
|-------|------|---------|
| `id` | bigint, PK | auto |
| `name` | string(255) | required |
| `email` | string(255) | unique |
| `password` | string(255) | hashed |
| `role` | string(255) | **`admin`** (default sejak migration 2026_07_28) |

### 1.7 Entity: PENGATURAN WEBSITE (Settings)

**Tabel:** `pengaturan_websites`
**Model:** `App\Models\PengaturanWebsite`
**Controller:** `App\Http\Controllers\PengaturanWebsiteController`

Relevan dengan organisasi karena menyimpan metadata gereja:
- `tahun_berdiri`
- `jumlah_jemaat`
- `jumlah_komisi`

### 1.8 Ringkasan Relasi Antar Entity

```
pengurus (kategori: gembala_sidang) ──→ TIM PELAYANAN INTI
pengurus (kategori: majelis)        ──→ MAJELIS
pengurus (kategori: komisi)         ──→ anggota komisi tertentu (via komisi_id)
    │
    └── belongsTo ─── komisis  ←─── KOMISI
                              (tidak memiliki field ketua/anggota sendiri)
                              (Anggota komisi disimpan di tabel pengurus)

bidangs ──→ hasMany ─── anggota_bidangs ←── ANGGOTA BIDANG
    │                                     (field: nama, foto, jabatan)
    │
    └── field: ketua (string) ──→ NAMA KETUA (bukan FK ke tabel lain)
```

### 1.9 Temuan Kritis

| # | Temuan | Dampak |
|---|--------|--------|
| 1 | `pengurus.jabatan` adalah **free text**, bukan enum/master data | Admin bisa salah ketik, tidak ada konsistensi jabatan |
| 2 | Tidak ada hierarki/parent-child antar pengurus | Tidak bisa menentukan siapa atasan siapa |
| 3 | `bidangs.ketua` adalah **string**, bukan FK ke `pengurus` | Jika ketua bidang adalah pengurus, tidak ada relasi formal |
| 4 | `AnggotaBidang` adalah entity terpisah dari `Pengurus` | Anggota bidang dan pengurus adalah data terpisah — anggota bidang tidak harus menjadi pengurus |
| 5 | `Komisi` tidak memiliki tabel anggota sendiri | Anggota komisi disimpan di `pengurus` dengan kategori `komisi` dan `komisi_id` |
| 6 | Tidak ada entity "Jabatan" atau "Role" terpisah | Semua jabatan disimpan sebagai string di `pengurus.jabatan` |

---

## 2. AUDIT MENU

### 2.1 Menu Navbar (PublicNavbar.tsx)

| # | Label | sectionId | Route | Klik dari Landing | Klik dari Halaman Lain |
|---|-------|-----------|-------|-------------------|------------------------|
| 1 | Home | `home` | `''` | Scroll #home | Navigate `/` (state scroll home) |
| 2 | Tentang | `tentang` | `''` | Scroll #tentang | Navigate `/` (state scroll tentang) |
| 3 | **Struktur Organisasi** | `''` | `/struktur-organisasi` | Navigate `/struktur-organisasi` | Navigate `/struktur-organisasi` |
| 4 | Jadwal Ibadah | `jadwal` | `/jadwal` | Scroll #jadwal | Navigate `/jadwal` |
| 5 | Komisi | `komisi` | `/komisi` | Scroll #komisi | Navigate `/komisi` |
| 6 | Bidang | `bidang` | `/bidang` | Scroll #bidang | Navigate `/bidang` |
| 7 | Berita | `berita` | `/berita` | Scroll #berita | Navigate `/berita` |
| 8 | Galeri | `galeri` | `/galeri` | Scroll #galeri | Navigate `/galeri` |
| 9 | Laporan Keuangan | `laporan-keuangan` | `/laporan-keuangan` | Scroll #laporan-keuangan | Navigate `/laporan-keuangan` |
| 10 | Kontak | `kontak` | `''` | Scroll #kontak | Navigate `/` (state scroll kontak) |

**Sumber data:** Semua menu statis (hardcode di `PublicNavbar.tsx`). Tidak ada data dinamis.

### 2.2 Menu Footer (PublicFooter.tsx)

| # | Label | Route | Tipe |
|---|-------|-------|------|
| 1 | Home | `/` | Route link |
| 2 | Tentang Kami | `/#tentang` | Anchor link |
| 3 | **Struktur Organisasi** | `/struktur-organisasi` | Route link |
| 4 | Jadwal Ibadah | `/jadwal` | Route link |
| 5 | Komisi & Pelayanan | `/komisi` | Route link |
| 6 | Bidang Pelayanan | `/bidang` | Route link |
| 7 | Berita & Pengumuman | `/berita` | Route link |
| 8 | Galeri Jemaat | `/galeri` | Route link |
| 9 | Laporan Keuangan | `/laporan-keuangan` | Route link |

**Sumber data:** Statis (hardcode di `PublicFooter.tsx`).

### 2.3 Menu Landing Page (Section Scroll)

WelcomePage terdiri dari section yang di-render sebagai komponen:

```
Hero(T) → About → Schedule → Ministry → BidangSection → News → Gallery → FinancePreview → CallToAction
```

Setiap section memiliki:
- **Link navigasi** ke halaman terkait (misal: "Lihat Semua Jadwal" → `/jadwal`)
- **Data** dari API endpoint masing-masing

### 2.4 Menu Sidebar Admin (AppLayout.tsx)

| # | Label | Route | Icon |
|---|-------|-------|------|
| 1 | Dashboard | `/admin/dashboard` | LayoutDashboard |
| 2 | Berita | `/admin/berita` | Newspaper |
| 3 | Jadwal Ibadah | `/admin/jadwal` | CalendarDays |
| 4 | **Pengurus** | `/admin/pengurus` | UserCheck |
| 5 | **Komisi** | `/admin/komisi` | Building2 |
| 6 | **Bidang** | `/admin/bidang` | LayoutList |
| 7 | Galeri | `/admin/galeri` | Images |
| 8 | Laporan Keuangan | `/admin/laporan-keuangan` | Wallet |

**Tidak ada di sidebar admin:**
- Renungan (controller ada, halaman admin tidak ada)
- Pengaturan Website (ada di route `/admin/pengaturan` tapi tidak ada di sidebar! — tapi ada di route)
- Struktur Organisasi (tidak perlu, karena sudah diwakili oleh Pengurus + Komisi + Bidang)

> **Catatan:** Route `/admin/pengaturan` ada di `App.tsx` tapi **tidak** muncul di sidebar `AppLayout.tsx`.

### 2.5 Menu ExploreNav (Bottom Navigation Card)

Muncul di bagian bawah setiap halaman publik:

| # | Label | Route |
|---|-------|-------|
| 1 | Beranda | `/` |
| 2 | Berita | `/berita` |
| 3 | Galeri | `/galeri` |
| 4 | Komisi | `/komisi` |
| 5 | Bidang | `/bidang` |
| 6 | **Struktur Organisasi** | `/struktur-organisasi` |
| 7 | Jadwal Ibadah | `/jadwal` |
| 8 | Laporan Keuangan | `/laporan-keuangan` |

**Sumber data:** Statis (hardcode di `ExploreNav.tsx`).

### 2.6 Duplikasi Menu

| Menu | Navbar | Footer | ExploreNav | Landing Section | Admin Sidebar |
|------|--------|--------|------------|----------------|---------------|
| Home | ✅ | ✅ | ✅ | ✅ (Hero) | ❌ |
| Tentang | ✅ | ✅ | ❌ | ✅ | ❌ |
| Struktur Organisasi | ✅ | ✅ | ✅ | ✅ (link from About) | ❌ |
| Jadwal Ibadah | ✅ | ✅ | ✅ | ✅ (Schedule) | ✅ |
| Komisi | ✅ | ✅ | ✅ | ✅ (Ministry) | ✅ |
| Bidang | ✅ | ✅ | ✅ | ✅ (BidangSection) | ✅ |
| Berita | ✅ | ✅ | ✅ | ✅ (News) | ✅ |
| Galeri | ✅ | ✅ | ✅ | ✅ (Gallery) | ✅ |
| Laporan Keuangan | ✅ | ✅ | ✅ | ✅ (FinancePreview) | ✅ |
| Kontak | ✅ | ❌ | ❌ | ✅ (CallToAction) | ❌ |

> ✅ Normal (navigasi sehat). Tidak ada duplikasi yang bermasalah.

---

## 3. AUDIT TENTANG KAMI

### 3.1 Data Source

Halaman "Tentang Kami" di landing (`About.tsx`) mengambil data dari **3 sumber**:

#### Sumber 1: Stats (dari settings → database)

```tsx
interface AboutProps {
  settings?: {
    tahun_berdiri?: string
    jumlah_jemaat?: string
    jumlah_komisi?: string
    tentang_gereja?: string
    deskripsi_singkat?: string
  } | null
}
```

Data berasal dari `GET /api/pengaturan-website` (dipanggil di `WelcomePage.tsx`).

**Tapi** ada fallback **hardcode**:
- `tahun_berdiri`: fallback `'1998'`
- `jumlah_jemaat`: fallback `'1.000+'`
- `jumlah_komisi`: fallback `'6'`

#### Sumber 2: Text konten (hardcode)

Paragraf di halaman Tentang:
> "Gereja DSCM Batu adalah persekutuan orang-orang percaya yang rindu..."
> "Selama lebih dari dua dekade, kami setia mendampingi..."

**Ini HARDCODE** — tidak berasal dari database. Field `tentang_gereja` di tabel `pengaturan_websites` tidak dipakai di sini.

#### Sumber 3: Tim Pelayanan (dari database → endpoint komposit)

```tsx
api.get<Organisasi>('/organisasi')
  .then(res => setOrganisasi(res.data))
```

**OrganisasiController@index** mengembalikan dari `GET /api/organisasi`:
```json
{
  "gembala_sidang": [ published Pengurus with kategori=gembala_sidang ],
  "majelis": [ published Pengurus with kategori=majelis ],
  "komisi": [ published Komisi ],
  "bidang": [ published Bidang with anggota ]
}
```

Yang ditampilkan di About.tsx **hanya** `gembala_sidang` + `majelis` (digabung sebagai "Tim Pelayanan").

### 3.2 Self-Healing / Empty State

| Skenario | Yang Terjadi |
|----------|-------------|
| Settings null | Fallback hardcode (1998, 1.000+, 6) |
| API gagal | Error banner "Gagal memuat data organisasi." |
| Tim pelayanan kosong | Empty state 👥 "Belum ada data pelayan" |
| Foto null | Placeholder inisial (huruf pertama nama) |

### 3.3 Apakah Ada Model Team?

**Tidak ada.** Tidak ada model `Team` atau `Pelayan` terpisah. Data tim pelayanan adalah `Pengurus` dengan kategori `gembala_sidang` atau `majelis`.

### 3.4 Ringkasan Temuan

| Aspek | Status |
|-------|--------|
| Stats (tahun berdiri, jemaat, komisi) | ✅ Dari database (pengaturan_websites) dengan fallback hardcode |
| Konten paragraf "Tentang" | ❌ **Hardcode** — tidak memanfaatkan field `tentang_gereja` dari database |
| Tim Pelayanan (foto, nama, jabatan) | ✅ Dari database (tabel pengurus, via endpoint /organisasi) |
| Foto tim pelayanan | ✅ Dari storage dengan accessor URL |
| Link ke halaman lengkap | ✅ `/struktur-organisasi` (hasil perbaikan sebelumnya) |

---

## 4. AUDIT KOMISI

### 4.1 Data Source

**Tabel:** `komisis`
**Endpoint public:** `GET /api/komisi`
**Endpoint admin:** CRUD `/api/admin/komisi`

### 4.2 Field Lengkap

| Field | Ada? | Tipe | Required? |
|-------|------|------|-----------|
| `nama` | ✅ | string(255) | ✅ |
| `icon` | ✅ | string(50), emoji | ❌ |
| `foto` | ✅ | string(255), path storage | ❌ (ditambahkan via migration add_foto_to_komisis) |
| `warna` | ✅ | string(100) | ❌ |
| `border` | ✅ | string(100) | ❌ |
| `badge` | ✅ | string(100) | ❌ |
| `deskripsi` | ✅ | text | ❌ |
| `profil` | ✅ | text | ❌ |
| `status` | ✅ | enum draft/publish | ❌ (default publish) |

### 4.3 Yang Tidak Ada

| Yang Dicari | Ada? | Keterangan |
|-------------|------|------------|
| **Ketua** | ❌ | Tidak ada field `ketua` di tabel `komisis` |
| **Anggota** | ⚠️ | Tidak ada tabel anggota komisi. Anggota komisi disimpan sebagai `Pengurus` dengan kategori `komisi` dan `komisi_id` mengarah ke komisi ini. |
| **Jumlah anggota** | ❌ | Tidak ada field counter |

### 4.4 Relasi

```
komisis (field: id, nama, icon, foto, ...)
   │
   └── hasMany ──→ pengurus (via komisi_id)
                   └── hanya jika kategori = 'komisi'
```

### 4.5 Frontend

| Halaman | Menampilkan |
|---------|-------------|
| **Ministry.tsx** (landing) | Max 4 komisi, card dengan foto/gradient + icon + deskripsi |
| **KomisiPage** | Grid semua komisi (published) |
| **KomisiDetailPage** | Hero + deskripsi + profil dari field `profil` |
| **AdminKomisiPage** | CRUD + upload foto |

### 4.6 Temuan

| # | Temuan | Dampak |
|---|--------|--------|
| 1 | **Tidak ada field ketua** di tabel komisi | Nama ketua tidak bisa disimpan di entity komisi. Jika perlu, harus via `Pengurus` dengan kategori=komisi |
| 2 | **Anggota komisi = data pengurus** | Anggota komisi disimpan di tabel `pengurus`, bukan tabel terpisah. Ini bisa jadi baik (single source of truth untuk semua pelayan gereja) |
| 3 | **Foto komisi** ada ✅ | Upload via admin, ditampilkan di card landing |
| 4 | **Tidak ada jumlah anggota** | Tidak ditampilkan di card landing |

---

## 5. AUDIT BIDANG

### 5.1 Apakah Bidang Entity Sendiri atau Hanya Kategori?

**Bidang adalah entity mandiri.** Bukan kategori.

Bidang memiliki **tabel sendiri** (`bidangs`), **model sendiri** (`App\Models\Bidang`), **controller sendiri** (`App\Http\Controllers\BidangController`), dan **endpoint sendiri** (`/api/bidang`, `/api/admin/bidang`).

### 5.2 Data Source

**Tabel:** `bidangs`
**Tabel anak:** `anggota_bidangs` (relasi hasMany)
**Endpoint public:** `GET /api/bidang`, `GET /api/bidang/{id}`
**Endpoint admin:** CRUD `/api/admin/bidang` + `/api/admin/anggota-bidang`

### 5.3 Field Lengkap

**Tabel `bidangs`:**

| Field | Ada? | Tipe |
|-------|------|------|
| `nama` | ✅ | string(255) |
| `foto` | ✅ | string(255), path |
| `ketua` | ✅ | **string(255)** — nama ketua |
| `deskripsi` | ✅ | text |
| `icon` | ✅ | string(50) |
| `warna` | ✅ | string(100) |
| `urutan` | ✅ | tinyint |
| `status` | ✅ | enum draft/publish |

**Tabel `anggota_bidangs`:**

| Field | Ada? | Tipe |
|-------|------|------|
| `bidang_id` | ✅ | FK → bidangs |
| `nama` | ✅ | string(255) |
| `foto` | ✅ | string(255), path |
| `jabatan` | ✅ | string(255), nullable |
| `urutan` | ✅ | tinyint |

### 5.4 Relasi

```
bidangs
   │
   ├── field: ketua (STRING, bukan FK)
   │
   └── hasMany ──→ anggota_bidangs
                     └── nama, foto, jabatan, urutan
```

### 5.5 Frontend

| Halaman | Menampilkan |
|---------|-------------|
| **BidangSection.tsx** (landing) | Max 3 bidang, card dengan foto/gradient + ketua |
| **BidangPage** | Grid semua bidang (published) |
| **BidangDetailPage** | Hero + deskripsi + **ketua** (ditampilkan khusus) + **grid anggota** |
| **AdminBidangPage** | CRUD bidang + kelola anggota bidang |

### 5.6 Temuan

| # | Temuan | Dampak |
|---|--------|--------|
| 1 | `bidangs.ketua` adalah **string**, bukan FK ke `pengurus` | Tidak ada relasi formal antara `Pengurus` dan `Bidang`. Seorang pengurus bisa menjadi ketua bidang tanpa tercatat di sistem. |
| 2 | **Anggota bidang** adalah entity terpisah dari `Pengurus` | Seseorang bisa menjadi anggota bidang tanpa menjadi `Pengurus` di struktur organisasi. Ini fleksibel tapi bisa tumpang tindih. |
| 3 | Setiap bidang bisa memiliki **banyak anggota** | ✅ via tabel `anggota_bidangs` |
| 4 | **Foto anggota** didukung | ✅ upload foto per anggota bidang |
| 5 | **Jabatan anggota** didukung | ✅ string nullable (contoh: "Sekretaris") |

---

## 6. AUDIT STRUKTUR ORGANISASI

### 6.1 Apakah Ada Jabatan Terstruktur?

| Fitur | Ada? | Implementasi |
|-------|------|-------------|
| Jabatan (position title) | ✅ | `pengurus.jabatan` — **free text** (tidak ada master data) |
| Kategori jabatan | ✅ | `pengurus.kategori` — **enum**: `gembala_sidang`, `majelis`, `komisi` |
| Parent-child hierarchy | ❌ | **Tidak ada** — tidak ada field `parent_id` atau `atasan_id` |
| Urutan (sorting) | ✅ | `pengurus.urutan` — angka tinyint |
| Role badge warna | ✅ | Hanya untuk `gembala_sidang` (gold) dan `majelis` (ivory) — di frontend About.tsx |

### 6.2 Apakah Hanya Daftar Card Biasa?

**Ya.** Saat ini:
- Landing `About.tsx`: menampilkan grid kartu semua pengurus (gembala_sidang + majelis) dengan foto, badge jabatan, nama, deskripsi.
- Halaman `StrukturOrganisasiPage`: menampilkan grid terpisah per kategori (Gembala Sidang, lalu Majelis), lalu grid komisi, lalu grid bidang.

**Tidak ada:**
- Hierarki visual (tree / org chart)
- Garis pelaporan (siapa melapor ke siapa)
- Tingkat/jenjang kepemimpinan

### 6.3 Data Flow Struktur Organisasi

```
                    ┌──────────────────────────────┐
                    │   GET /api/organisasi         │
                    │   (OrganisasiController)      │
                    └──────────────┬───────────────┘
                                   │
                    ┌──────────────▼───────────────┐
                    │         Response JSON         │
                    ├───────────────────────────────┤
                    │  gembala_sidang: Pengurus[]   │
                    │  majelis:        Pengurus[]   │
                    │  komisi:         Komisi[]     │
                    │  bidang:         Bidang[]     │
                    └───────────────────────────────┘
                                   │
            ┌──────────────────────┼──────────────────────┐
            ▼                      ▼                      ▼
    About.tsx              StrukturOrganisasi      (Admin)
    (landing)              Page                    AdminPengurus
    "Tim Pelayanan"        Full page               Page
    gembala + majelis      gembala                  CRUD
                           + majelis                pengurus
                           + komisi                 + komisi
                           + bidang                 + bidang
```

### 6.4 Yang Dimiliki Sekarang

| Entity | Tabel | Ditampilkan di Struktur Organisasi? |
|--------|-------|-------------------------------------|
| Gembala Sidang | `pengurus` (kategori=gembala_sidang) | ✅ Sebagai "Gembala Sidang / Pendeta" |
| Majelis | `pengurus` (kategori=majelis) | ✅ Sebagai "Majelis" |
| Komisi | `komisis` | ✅ Sebagai "Komisi & Pelayanan" |
| Bidang | `bidangs` + `anggota_bidangs` | ✅ Sebagai "Bidang Pelayanan" |
| Pengurus kategori "komisi" | `pengurus` (kategori=komisi) | ❌ Tidak ditampilkan di Landing About (karena filter hanya gembala_sidang + majelis) maupun StrukturOrganisasiPage |

---

## 7. REKOMENDASI

### 7.1 Rekomendasi Struktur Organisasi

Berdasarkan data yang **benar-benar ada** di project, berikut struktur organisasi yang paling masuk akal:

```
                    GEMBALA SIDANG / PENDETA
                    (pengurus kategori=gembala_sidang)
                            │
                    ┌───────┴───────┐
                    │               │
               MAJELIS         SEKRETARIS
               (kategori=      BENDARAHA
                majelis)       DIAKEN
                               (semua disimpan di
                                pengurus.jabatan
                                dengan kategori=majelis)
                    │
    ┌───────────────┼───────────────────┐
    │               │                   │
  KOMISI         BIDANG            TIM LAIN
  (komisis)     (bidangs)         (pengurus
    │               │            kategori=komisi)
    │               │
    │          Anggota Bidang
    │          (anggota_bidangs)
    │
Anggota Komisi
(pengurus dgn
 kategori=komisi
 & komisi_id)
```

### 7.2 Rekomendasi Perbaikan Data

| # | Rekomendasi | Prioritas | Alasan |
|---|-------------|-----------|--------|
| 1 | **Master data jabatan** — buat tabel `jabatans` atau gunakan enum yang diperluas | **Tinggi** | Mencegah inkonsistensi (saat ini free text) |
| 2 | **Tambah field `parent_id`** di tabel `pengurus` (self-referencing FK) | **Tinggi** | Memungkinkan hierarki atasan-bawahan |
| 3 | **Tambah field `jenjang`** atau `tingkat` di `pengurus` | **Sedang** | Untuk menentukan level hierarki secara numerik |
| 4 | **Ubah `bidangs.ketua` jadi FK** ke `pengurus` | **Sedang** | Formal hubungan antara Bidang dan Pengurus |
| 5 | **Tampilkan kategori `komisi`** di Landing About | **Rendah** | Saat ini pengurus kategori komisi tidak tampil di "Tim Pelayanan" |
| 6 | **Pakai field `tentang_gereja`** dari database di About.tsx | **Rendah** | Kurangi hardcode |
| 7 | **Tambah field `jumlah_anggota`** di komisi (atau computed) | **Rendah** | Bisa ditampilkan di card landing |

### 7.3 Rekomendasi Struktur Data Baru

```
TABEL JABATAN (baru)
├── id
├── nama (Pendeta, Gembala Sidang, Penatua, Diaken, Sekretaris, Bendahara, ...)
├── kategori (mengacu ke enum yang ada: gembala_sidang / majelis)
├── tingkat (1, 2, 3, ... — untuk hierarki)
└── urutan

TABEL PENGURUS (diperbarui)
├── semua field existing tetap
├── jabatan_id (FK → jabatans.id) — MENGGANTIKAN field jabatan string
├── parent_id (FK → pengurus.id, self-reference, nullable)
└── bidang_id (FK → bidangs.id, nullable) — untuk relasi formal antara pengurus dan bidang
```

### 7.4 Rekomendasi Visual (Org Chart)

Halaman Struktur Organisasi bisa ditingkatkan dengan:

```
┌─────────────────────────────────────┐
│                                     │
│          GEMBALA SIDANG             │
│          (Pendeta John)             │
│                                     │
├──────────┬─────────────┬────────────┤
│          │             │            │
│ MAJELIS  │   KOMISI    │   BIDANG   │
│ (3 org)  │   (4 item)  │  (3 item)  │
│          │             │            │
├──────────┤             │            │
│ Pdt. A   │             │            │
│ Sek. B   │             │            │
│ Bend. C  │             │            │
└──────────┴─────────────┴────────────┘
```

### 7.5 Rekomendasi Menu Admin

Tambahkan menu **Pengaturan Website** ke sidebar admin `AppLayout.tsx` karena saat ini routenya ada tapi tidak muncul di sidebar.

### 7.6 Kesimpulan

Struktur organisasi saat ini sudah cukup baik untuk menampilkan **daftar anggota tim pelayanan** (flat list dengan kategori). Namun **belum mendukung**:

- Hierarki organisasi (siapa atasan siapa)
- Master data jabatan (free text saat ini)
- Hubungan formal antara Bidang ↔ Pengurus

Untuk website informasi publik dengan skala gereja kecil-menengah, struktur saat ini **sudah mencukupi**. Jika diperlukan organisasi yang lebih kompleks (gereja besar dengan banyak jenjang), rekomendasi di section 7.3 perlu diimplementasikan.
