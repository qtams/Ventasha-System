#!/bin/bash
# Packs the built website and the backend code into deploy/build/ventasha.tar.gz.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=deploy/build
rm -rf "$OUT" && mkdir -p "$OUT/backend"
(cd frontend && npm run build -- --outDir ../deploy/build/web --emptyOutDir)
cp -r deploy/public_html/. "$OUT/web/"
tar -C backend -cf - --exclude='*.sqlite*' app bootstrap/app.php bootstrap/providers.php config database public resources routes artisan composer.json composer.lock | tar -C "$OUT/backend" -xf -
tar -C "$OUT" -czf "$OUT/ventasha.tar.gz" web backend
