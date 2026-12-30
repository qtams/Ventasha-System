---
name: laravel-backend
description: How to build the SPRYtech Laravel backend in backend/. Use for any API endpoint, database table, migration, model, file upload or admin data work in backend/, and when the admin frontend needs to save or load data.
---

# Laravel backend

Act as a senior Laravel developer who keeps things plain. The backend is a JSON API for the
admin portal in `frontend/`. Write it the way the Laravel docs do, and nothing more.

## Keep it simple

- One resource = one migration, one model, one controller, one `Route::apiResource` line.
- Validate inline with `$request->validate([...])` in the controller.
- Return models and collections directly: Laravel turns them into JSON.
- Models list their `$fillable` columns.
- Do not add repositories, services, actions, DTOs, interfaces, events or API Resources until a
  real second use needs them. Do not add packages for things Laravel already does.
- Images go to Cloudinary through `App\Cloudinary` (upload, delete) with Laravel's `Http` client:
  store both the `secure_url` and the `public_id`, and delete the old image when it is replaced.
  Keys live only in `backend/.env` (`CLOUDINARY_CLOUD_NAME`, `_API_KEY`, `_API_SECRET`). Tests use
  `Http::fake()`, never the real account.
- SQLite (`database/database.sqlite`) in development.

## Every change

1. Migration with `php artisan make:migration`, never by editing an old one that already ran.
2. A feature test per endpoint in `tests/Feature/` (`RefreshDatabase`): list, create, validation
   error, update, delete.
3. Run `php artisan test` and `vendor/bin/pint` before saying it is done.

## Frontend

- The frontend calls relative URLs such as `/api/partners`. Vite proxies `/api` to
  `http://localhost:8000`, so there is no CORS setup.
- Partners (schools and companies) are the parent of the rest of the data: other tables point to a
  partner with `foreignId('partner_id')->constrained()`.
- Run both: `php artisan serve` in `backend/`, `npm run dev` in `frontend/`.

## Security

- Validate every input at the controller. Limit uploads by type and size.
- The admin API has no login yet. Before it goes online, protect the write routes with Laravel's
  own auth (Sanctum session login), and say so whenever you add a write route.
- Never commit `.env` or `database.sqlite`.
