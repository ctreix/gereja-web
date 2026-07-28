#!/usr/bin/env bash
# ─── Laravel Startup Script ───────────────────────────────────────────────────
# Otomatis menjalankan persiapan deploy.
#
# Platform support:
#   Render:  jalankan script ini via Start Command
#   Hostinger: jalankan command ini SATU KALI via SSH/Terminal setelah upload
#              (Hostinger menggunakan PHP-FPM + nginx, bukan php artisan serve)
#
# Untuk Hostinger, setelah upload + import database, jalankan:
#   php artisan key:generate --force
#   php artisan migrate --force
#   php artisan storage:link
#   php artisan config:cache
#   php artisan route:cache
#   php artisan db:seed --class=DatabaseSeeder --force

set -e

echo "=== Starting deployment setup ==="

# 1. Generate app key if not set
if [ -z "$APP_KEY" ] || [ "$APP_KEY" = " " ]; then
    echo "Generating APP_KEY..."
    php artisan key:generate --force
fi

# 2. Run database migrations
echo "Running database migrations..."
php artisan migrate --force

# 3. Cache config
echo "Caching config..."
php artisan config:cache

# 4. Cache routes (api.php tidak pakai closures — semua controller-based)
echo "Caching routes..."  php artisan route:cache || echo "⚠️ route:cache skipped (non-fatal)"

# 5. Create storage link (if using local file storage)
php artisan storage:link --force 2>/dev/null || true

# 6. Run seeder (admin account)
echo "Running seeder..."
php artisan db:seed --class=DatabaseSeeder --force 2>/dev/null || echo "ℹ️ Seeder skipped (already seeded or admin exists)"

# ─── Production Server ────────────────────────────────────────────────────────
# Render: gunakan php artisan serve (single-threaded, cukup untuk dev/staging)
# Hostinger: PHP-FPM sudah handle ini — TIDAK perlu php artisan serve
#
if [ -n "${RENDER:-}" ] || [ -n "${PORT:-}" ]; then
    echo "=== Starting Laravel server on 0.0.0.0:${PORT:-8080} ==="
    php artisan serve --host=0.0.0.0 --port=${PORT:-8080}
else
    echo "=== Setup selesai! ==="
    echo "Terdeteksi: BUKAN Render (tidak ada PORT env)."
    echo "Jika di Hostinger: aplikasi dilayani oleh PHP-FPM/nginx."
    echo "Pastikan Document Root mengarah ke: backend/public/"
fi
