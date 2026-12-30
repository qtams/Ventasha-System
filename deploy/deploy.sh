#!/bin/bash
# Deploys from this computer: bash deploy/deploy.sh   (run the tests first). It also updates the server's own script.
# Normally not needed: every push to main deploys (.github/workflows/deploy.yml).
set -euo pipefail
cd "$(dirname "$0")/.."
SERVER=(-i "$HOME/.ssh/sprytech_hostinger" -p 65002 u299570605@145.223.108.114)
bash deploy/build.sh
ssh "${SERVER[@]}" 'cat > ~/ventasha-deploy.sh && chmod 700 ~/ventasha-deploy.sh' < deploy/server-deploy.sh
ssh "${SERVER[@]}" '~/ventasha-deploy.sh' < deploy/build/ventasha.tar.gz
