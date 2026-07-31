#!/bin/bash
# ─── Deployment Script — Hostinger (Subdomain Admin) ──────────────────────
#
# Script ini membangun frontend dan menyiapkan file untuk deployment
# ke Hostinger dengan struktur subdomain:
#
#   https://domain.com           → Public Website
#   https://admin.domain.com     → Admin Dashboard
#
# Prerequisites:
#   - Node.js 20+ untuk build frontend
#   - PHP 8.3+ di server Hostinger
#   - Composer untuk backend dependencies
#
# Cara pakai:
#   1. Jalankan script ini di local machine
#   2. Upload hasil build ke Hostinger via FTP / cPanel / SSH
#
# ───────────────────────────────────────────────────────────────────────────

set -e

# ─── Konfigurasi ───────────────────────────────────────────────────────────
# Sesuaikan dengan domain Anda
APP_DOMAIN="dscmbatu.org"
PUBLIC_URL="https://${APP_DOMAIN}"
ADMIN_URL="https://admin.${APP_DOMAIN}"
API_URL="https://api.${APP_DOMAIN}"

# Warna output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║     🚀 Deployment — Gereja DSCM Batu                   ║${NC}"
echo -e "${YELLOW}╠══════════════════════════════════════════════════════════╣${NC}"
echo -e "${YELLOW}║  Public: ${PUBLIC_URL}${NC}"
echo -e "${YELLOW}║  Admin:  ${ADMIN_URL}${NC}"
echo -e "${YELLOW}║  API:    ${API_URL}${NC}"
echo -e "${YELLOW}╚══════════════════════════════════════════════════════════╝${NC}"
echo ""

# ─── Step 1: Build Frontend ────────────────────────────────────────────────
echo -e "${GREEN}[1/5]📦  Building frontend...${NC}"

cd frontend

# Install dependencies jika belum
if [ ! -d "node_modules" ]; then
  echo "  → Installing npm dependencies..."
  npm install
fi

# Build dengan env production
echo "  → Building with VITE_ADMIN_URL=${ADMIN_URL}"
VITE_API_URL="${API_URL}/api" \
VITE_ADMIN_URL="${ADMIN_URL}" \
VITE_PUBLIC_URL="${PUBLIC_URL}" \
  npm run build

cd ..

echo -e "${GREEN}  ✅ Frontend built: frontend/dist/${NC}"
echo ""

# ─── Step 2: Siapkan folder untuk deployment ───────────────────────────────
echo -e "${GREEN}[2/5]📁  Preparing deployment folders...${NC}"

DEPLOY_DIR="./deploy-hostinger"
rm -rf "${DEPLOY_DIR}"
mkdir -p "${DEPLOY_DIR}/public_html"
mkdir -p "${DEPLOY_DIR}/admin"

# Copy frontend build ke kedua folder
cp -r frontend/dist/* "${DEPLOY_DIR}/public_html/"
cp -r frontend/dist/* "${DEPLOY_DIR}/admin/"

# Copy backend (API) ke folder public_html
# Gunakan cp -r (cross-platform) + hapus folder yang tidak perlu
echo "  → Copying backend..."
cp -r backend/ "${DEPLOY_DIR}/public_html/api/"

# Hapus folder yang tidak diperlukan di production
rm -rf "${DEPLOY_DIR}/public_html/api/node_modules"
rm -rf "${DEPLOY_DIR}/public_html/api/vendor"
rm -rf "${DEPLOY_DIR}/public_html/api/.env"
rm -rf "${DEPLOY_DIR}/public_html/api/.git"
rm -rf "${DEPLOY_DIR}/public_html/api/storage/framework/cache/data"

echo -e "${GREEN}  ✅ Deployment folder ready: ${DEPLOY_DIR}/${NC}"
echo ""

# ─── Step 3: Buat konfigurasi .env untuk Hostinger ─────────────────────────
echo -e "${GREEN}[3/5]⚙️  Creating .env for production...${NC}"

cat > "${DEPLOY_DIR}/public_html/api/.env" << EOF
APP_NAME="Gereja DSCM Batu"
APP_ENV=production
APP_KEY=
APP_DEBUG=false
APP_URL=${API_URL}

APP_LOCALE=id
APP_FALLBACK_LOCALE=id

BCRYPT_ROUNDS=12
LOG_CHANNEL=stack
LOG_LEVEL=info

# ─── Database (isi dengan credentials Hostinger) ────────────────────────────
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=gereja_dscm
DB_USERNAME=root
DB_PASSWORD=

# ─── CORS & Sanctum ─────────────────────────────────────────────────────────
FRONTEND_URL=${PUBLIC_URL}
ADMIN_URL=${ADMIN_URL}
SANCTUM_STATEFUL_DOMAINS=.${APP_DOMAIN}
SESSION_DOMAIN=
SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax

# ─── Cache & Queue ──────────────────────────────────────────────────────────
CACHE_STORE=database
QUEUE_CONNECTION=database

# ─── Admin Password (untuk seeder) ──────────────────────────────────────────
ADMIN_PASSWORD=
EOF

echo -e "${YELLOW}  ⚠️  JANGAN LUPA: Edit ${DEPLOY_DIR}/public_html/api/.env${NC}"
echo -e "${YELLOW}     - Set APP_KEY (php artisan key:generate)${NC}"
echo -e "${YELLOW}     - Set DB_* dengan credentials Hostinger${NC}"
echo -e "${YELLOW}     - Set ADMIN_PASSWORD${NC}"
echo ""

# ─── Step 4: Buat file .htaccess untuk root domain ─────────────────────────
echo -e "${GREEN}[4/5]📝  Creating .htaccess for SPA routing...${NC}"

# Folder public_html
cat > "${DEPLOY_DIR}/public_html/.htaccess" << 'EOF'
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Jika file atau folder benar-benar ada, serve langsung
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d

  # Jika bukan /api/ dan bukan /storage/, rewrite ke index.html (SPA)
  RewriteCond %{REQUEST_URI} !^/api/
  RewriteCond %{REQUEST_URI} !^/storage/
  RewriteRule ^ index.html [L]
</IfModule>
EOF

# .htaccess untuk Laravel di subfolder /api/ — rewrite ke public/index.php
cat > "${DEPLOY_DIR}/public_html/api/.htaccess" << 'EOF'
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /api/

  # Minta langsung ke public/index.php (Laravel entry point)
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule ^(.*)$ public/index.php [QSA,L]
</IfModule>

<IfModule mod_headers.c>
  # Izinkan CORS untuk kedua subdomain (backend di subfolder)
  SetEnvIf Origin "https?://(admin\\.)?dscmbatu\\.org$" CORS_ORIGIN=$0
  Header always set Access-Control-Allow-Origin "%{CORS_ORIGIN}e" env=CORS_ORIGIN
  Header always set Access-Control-Allow-Credentials "true"
  Header always set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS"
  Header always set Access-Control-Allow-Headers "Content-Type, Authorization, X-Requested-With, X-XSRF-TOKEN"
</IfModule>
EOF

# Folder admin
cat > "${DEPLOY_DIR}/admin/.htaccess" << 'EOF'
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # SPA routing untuk admin subdomain
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule ^ index.html [L]
</IfModule>
EOF

echo -e "${GREEN}  ✅ .htaccess created${NC}"
echo ""

# ─── Step 5: Petunjuk Upload ───────────────────────────────────────────────
echo -e "${GREEN}[5/5]📋  Deployment Instructions${NC}"
echo ""
echo -e "${YELLOW}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  📤 Upload ke Hostinger                                ║${NC}"
echo -e "${YELLOW}╠══════════════════════════════════════════════════════════╣${NC}"
echo -e "${YELLOW}║                                                         ║${NC}"
echo -e "${YELLOW}║  1. FTP / cPanel → upload folder ini:                  ║${NC}"
echo -e "${YELLOW}║     ${DEPLOY_DIR}/                                      ║${NC}"
echo -e "${YELLOW}║                                                         ║${NC}"
echo -e "${YELLOW}║  2. Struktur di Hostinger:                              ║${NC}"
echo -e "${YELLOW}║     public_html/  → ${PUBLIC_URL}          ║${NC}"
echo -e "${YELLOW}║       ├── assets/ (frontend build)                      ║${NC}"
echo -e "${YELLOW}║       ├── index.html                                   ║${NC}"
echo -e "${YELLOW}║       ├── .htaccess                                    ║${NC}"
echo -e "${YELLOW}║       └── api/ (Laravel backend)                       ║${NC}"
echo -e "${YELLOW}║                                                         ║${NC}"
echo -e "${YELLOW}║     admin/       → ${ADMIN_URL}    ║${NC}"
echo -e "${YELLOW}║       ├── assets/ (sama dengan public)                  ║${NC}"
echo -e "${YELLOW}║       ├── index.html                                   ║${NC}"
echo -e "${YELLOW}║       └── .htaccess                                    ║${NC}"
echo -e "${YELLOW}║                                                         ║${NC}"
echo -e "${YELLOW}║  3. SSH / cPanel → Terminal:                           ║${NC}"
echo -e "${YELLOW}║     cd public_html/api                                  ║${NC}"
echo -e "${YELLOW}║     composer install --no-dev --optimize-autoloader     ║${NC}"
echo -e "${YELLOW}║     php artisan key:generate --force                    ║${NC}"
echo -e "${YELLOW}║     php artisan migrate --force                         ║${NC}"
echo -e "${YELLOW}║     php artisan storage:link                            ║${NC}"
echo -e "${YELLOW}║     php artisan db:seed --class=DatabaseSeeder --force  ║${NC}"
echo -e "${YELLOW}║     php artisan config:cache                            ║${NC}"
echo -e "${YELLOW}║     php artisan route:cache                             ║${NC}"
echo -e "${YELLOW}║                                                         ║${NC}"
echo -e "${YELLOW}║  4. Set subdomain admin.domain.com di cPanel:           ║${NC}"
echo -e "${YELLOW}║     → Arahkan ke folder admin/                          ║${NC}"
echo -e "${YELLOW}║     → Pastikan document root = folder admin             ║${NC}"
echo -e "${YELLOW}║                                                         ║${NC}"
echo -e "${YELLOW}║  ⚠️  Alternatif: deploy backend sebagai subdomain:      ║${NC}"
echo -e "${YELLOW}║     Jika public_html/api/.htaccess tidak bekerja,        ║${NC}"
echo -e "${YELLOW}║     buat subdomain api.domain.com → backend/public/     ║${NC}"
echo -e "${YELLOW}║     lalu set VITE_API_URL=https://api.domain.com/api    ║${NC}"
echo -e "${YELLOW}║                                                         ║${NC}"
echo -e "${YELLOW}╚══════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${GREEN}✅  Done! Upload ${DEPLOY_DIR}/ ke Hostinger.${NC}"
