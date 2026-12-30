#!/bin/bash
# Runs on the Hostinger server, started by deploy.sh with a release (tar.gz) on stdin.
#   ~/ventasha/releases/<time>/   backend code, one folder per deploy (the last 3 are kept, for rollback)
#   ~/ventasha/shared/            .env, database.sqlite, storage/, backups/: kept across deploys
#   ~/ventasha/current            link to the live release
#   public_html/                  the website; public_html/api/index.php starts the backend
set -euo pipefail

APP="$HOME/ventasha"
SHARED="$APP/shared"
WEB="$HOME/domains/ventasha.online/public_html"
PHP=/opt/alt/php85/usr/bin/php # choose PHP 8.5 for ventasha.online in hPanel too
REL="$APP/releases/$(date +%Y%m%d-%H%M%S)"

[ -f "$SHARED/.env" ] && [ -f "$SHARED/database.sqlite" ] || { echo "Missing .env or database.sqlite in $SHARED (see deploy/README.md)"; exit 1; }
mkdir -p "$REL" "$SHARED/backups" "$SHARED"/storage/{app/private,framework/{cache/data,sessions,views},logs}
chmod 711 "$APP" "$SHARED"; chmod 600 "$SHARED/.env" "$SHARED/database.sqlite"; chmod 700 "$SHARED/backups"

trap 'rm -rf "$REL"; echo "Deploy failed: the live version is unchanged"' ERR
tar -xzf - -C "$REL"
cd "$REL/backend"
ln -sfn "$SHARED/.env" .env
ln -sfn "$SHARED/storage" storage
mkdir -p bootstrap/cache
$PHP /usr/local/bin/composer install --no-dev --optimize-autoloader --no-interaction --no-progress --quiet
$PHP -r '(new PDO("sqlite:$argv[1]"))->exec("VACUUM INTO \x27$argv[2]\x27");' "$SHARED/database.sqlite" "$SHARED/backups/$(basename "$REL").sqlite"
$PHP artisan migrate --force
$PHP artisan config:cache
$PHP artisan route:cache
trap - ERR
ln -sfn "$REL/backend" "$APP/current"
ls -1dt "$APP"/releases/*/ | tail -n +4 | xargs -r rm -rf

if [ -d "$WEB" ]; then
  cp -r "$REL/web/." "$WEB/" # older assets stay, for screens that are still open
  rm -f "$WEB/default.php"   # Hostinger's placeholder page
  echo "Live: $(basename "$REL")"
else
  echo "Backend ready, but ventasha.online is not added to this hosting yet: add it in hPanel, then deploy again"
fi
