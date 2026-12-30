# Deploying ventasha.online

Every push to `main` is tested and put live on Hostinger by `.github/workflows/deploy.yml`. From this computer:
`bash deploy/deploy.sh`; needed after changing `server-deploy.sh`, which GitHub can not update. How the server is laid out: see the top of
`server-deploy.sh`.

- `ventasha.online` must be a website in hPanel, on PHP 8.5, with SSL on.
- Settings are in `~/ventasha/shared/.env` on the server. After changing them, deploy again.
- Each deploy first copies the database to `~/ventasha/shared/backups`.
- Back to the version before: `ln -sfn ~/ventasha/releases/<time>/backend ~/ventasha/current`.
- New admin or a forgotten password: in `~/ventasha/current`, run
  `/opt/alt/php85/usr/bin/php artisan app:create-admin <username>`.
