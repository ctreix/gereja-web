# Ganti Foto Hero (Landing Page)

Panduan mengganti foto latar bagian Hero (section pertama di landing page).

---

## Ringkasnya

| Pertanyaan | Jawaban |
|---|---|
| **File yang diganti** | `frontend/public/assets/hero.png` (satu-satunya file yang diubah manual) |
| **Nama file** | Harus tetap `hero.png` — jangan diganti namanya |
| **File lain** | `hero.avif` & `hero.webp` **jangan diedit manual** — dihasilkan otomatis |
| **Perintah** | `npm run optimize:hero` (atau otomatis saat `npm run build`) |
| **Kode yang perlu diubah** | Tidak ada — `src/components/welcome/Hero.tsx` sudah otomatis memakai file ini |

---

## Cara kerja (2 menit)

Hero memakai tag `<picture>` di `src/components/welcome/Hero.tsx` dengan urutan:

```
AVIF (terkecil) → WebP → PNG (fallback)
```

Browser otomatis memilih format paling ringan yang didukungnya. Foto PNG asli
di-resize dan dikompresi oleh skrip `frontend/scripts/optimize-hero.mjs`:

- Lebar maksimal **1920px** (lebih lebar tidak perlu untuk layar penuh)
- Kualitas **AVIF 62**, **WebP 78** — jauh lebih ringan dari PNG asli
- Orientasi EXIF dihormati otomatis (`.rotate()`)

> Jika `hero.png` tidak ada saat build, skrip di-skip (log `Sumber tidak
> ditemukan, dilewati`) dan fallback PNG tidak akan tampil — pastikan file
> sumber selalu ada.

---

## Langkah-langkah

### 1. Ganti file sumber

Tempatkan foto baru di:

```
frontend/public/assets/hero.png
```

(menimpa file lama, nama tetap `hero.png`).

### 2. Generate varian terkompresi

```bash
cd frontend
npm run optimize:hero
```

Menghasilkan `hero.avif` dan `hero.webp` di folder yang sama.
Atau langsung jalankan `npm run build` — skrip berjalan otomatis lewat hook
`prebuild`, jadi varian selalu segar setiap build.

### 3. Deploy

**Frontend build penuh** (disarankan, jika ada perubahan kode lain):

```bash
VITE_API_BASE_URL=https://api.example.com VITE_PUBLIC_SITE_URL=https://gereja.example.com npm run build
# upload isi dist/ ke server (lihat DEPLOYMENT.md)
```

**Hanya ganti foto** (tanpa build penuh, bila server tidak perlu di-build
ulang — file `hero.*` bersifat statis di `dist/assets/`):

```
upload: dist/assets/hero.png + hero.avif + hero.webp
ke:    folder assets di document root web publik
```

---

## Tips foto hero yang bagus

- **Landscape lebar** — rasio 16:9 atau lebih lebar (mis. 1920×1080 ke atas).
  Foto potret akan tampak ter-crop oleh `object-cover`.
- **Subjek di tengah / bagian atas** — karena ada teks judul besar di tengah
  dan CTA di bawahnya.
- **Hindari area sangat terang di tengah** — overlay gradien gelap + teks
  putih butuh kontras agar terbaca.
- **Ukuran file wajar** (mis. < 2 MB) — skrip mengompresi otomatis, tetapi
  sumber yang lebih ringan mempercepat proses build.
- **Tanpa watermark di tengah** — akan tertutup teks headline.

---

## Referensi

- Komponen: `frontend/src/components/welcome/Hero.tsx`
- Skrip optimasi: `frontend/scripts/optimize-hero.mjs`
- File foto: `frontend/public/assets/hero.{png,avif,webp}`
