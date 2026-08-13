# Ganti Foto Hero (Landing Page)

Panduan mengganti foto latar bagian Hero (section pertama di landing page).

---

## Ringkasnya

| Pertanyaan | Jawaban |
|---|---|
| **File yang diganti (SEBELUM build, oleh developer)** | `frontend/public/assets/hero.png` |
| **File yang diganti (SETELAH deploy, di server, oleh siapa saja)** | `public_html/assets/hero.png` |
| **Nama file** | Harus tetap `hero.png` — jangan diganti namanya |
| **Perintah optimasi** | `npm run optimize:hero` (atau otomatis saat `npm run build`) |
| **Kode yang perlu diubah** | Tidak ada — `src/components/welcome/Hero.tsx` otomatis memakai `/assets/hero.png` |

> Foto hero kini **satu file saja** — tanpa varian AVIF/WebP. Browser selalu
> memuat `hero.png`. Ini sengaja: agar admin di server cukup menimpa **satu
> file** lewat File Manager, tanpa harus tahu format gambar.

---

## Cara 1 — Ganti langsung di server (tanpa developer, ±2 menit)

Setelah website di-deploy, siapa pun dengan akses hosting bisa mengganti foto
hero **tanpa menyentuh source code**:

1. Buka **Hostinger hPanel → File Manager** → masuk ke folder web publik
   (`public_html`, atau folder subdomain web publik).
2. Buka folder **`assets`**.
3. **Upload / timpa `hero.png`** dengan foto baru (nama harus tetap `hero.png`).
4. Buka website → **hard-refresh** browser (`Ctrl+Shift+R`) agar cache lama hilang.

### Tips agar website tetap cepat

- Gunakan foto beresolusi cukup: maksimal **1920×1080 px** (lebih besar hanya
  memperberat loading, tampilan tetap sama).
- Kompres dulu ke ukuran **di bawah 1 MB** (mis. lewat https://tinypng.com
  atau tools serupa) sebelum di-upload.
- Foto portrait/tegak juga bisa — Hero memakai `object-cover` sehingga
  gambar selalu terisi penuh tanpa terdistorsi.

---

## Cara 2 — Ganti saat build (oleh developer)

1. Timpa `frontend/public/assets/hero.png` dengan foto baru.
2. Jalankan:
   ```bash
   cd frontend
   npm run optimize:hero
   ```
   Foto otomatis di-resize (maks 1920px lebar) dan dikompresi **in place**.
   (Perintah ini juga berjalan otomatis lewat `prebuild` saat `npm run build`.)
3. Upload `dist/` seperti biasa.

> Jika `hero.png` tidak ada saat build, skrip di-skip (log `Sumber tidak
> ditemukan, dilewati`) — pastikan file sumber selalu ada agar hero tampil.

---

## FAQ

**Q: Saya sudah timpa hero.png tapi gambar di website tidak berubah.**
Browser menyimpan cache gambar dengan kuat — tekan `Ctrl+Shift+R`
(hard reload) atau buka di tab baru / mode incognito. Pastikan juga nama
file di server persis `hero.png` (huruf kecil semua).

**Q: Apakah perlu mengubah file lain?**
Tidak. Tidak ada varian AVIF/WebP lagi — satu `hero.png` sudah cukup.
