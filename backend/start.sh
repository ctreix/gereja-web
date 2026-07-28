#!/usr/bin/env bash
# ─── Render / Laravel Startup Script ──────────────────────────────────────────
# This script runs when the backend is deployed on Render.
# It prepares the Laravel application and starts the PHP server.

# Exit on error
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

# 3. Cache config (routes are NOT cached — api.php uses closures which break route:cache)
echo "Caching config..."
php artisan config:cache

# 4. Create storage link (if using local file storage)
php artisan storage:link --force 2>/dev/null || true

# 5. Start PHP server
# NOTE: php artisan serve is a single-threaded dev server.
#       For production traffic, replace with PHP-FPM + nginx via Dockerfile.
echo "=== Starting Laravel server on 0.0.0.0:${PORT:-8080} ==="
php artisan serve --host=0.0.0.0 --port=${PORT:-8080}
