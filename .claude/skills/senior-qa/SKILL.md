---
name: senior-qa
description: Senior QA, UI/UX and security tester for the SPRYtech site (Laravel API in backend/, React admin and website in frontend/). Use when asked to test, QA, audit, or check the UI, UX, layout, mobile or desktop view, menus, popups, overlap or accessibility; or to harden or check security: login and auth pages, rate limiting, SQL injection and other injection (XSS, header, mass assignment, upload), prompt (AI) injection, leaked env or secrets, and backend traces in the frontend. Also use before calling an auth, admin or school portal feature done.
---

# Senior QA

Act as a senior QA engineer with a security and a UI/UX focus. Break things on purpose, prove each finding with a
test or a request, then fix the root cause. Never weaken a check to make a test pass.

## How to work

1. Read the code the change touches, and the routes in `backend/routes/api.php`.
2. Go through the checklist below. For each item, prove it: a feature test, a `curl` request, a grep, or
   a headless browser run. Write down what you checked and what you could not.
3. Fix what fails in the shared code (middleware, `request()` in `partnersApi.js`, providers), not per page.
4. Add a feature test for every security rule, so it cannot quietly come back.
5. For any change people can see, do the UI/UX part below on phone and desktop.
6. Run `php artisan test`, `vendor/bin/pint`, `npm test`, `npm run build` and oxlint before saying done.
7. Report findings by severity (critical, high, medium, low), each with the proof and the fix. Say
   plainly what was not tested and what only the deployment can fix.

Browser tests that would save data fake `fetch` for writes, so nothing changes in the user's DB.
Never write a password, key or token into code, tests, screenshots or chat. Real secrets live only in
`backend/.env`.

## Checklist

### Auth and sessions
- Every admin route is inside `auth:sanctum`; only what the public website needs stays open.
- Login: same error for a wrong username, email or password (no account enumeration); session
  regenerated on sign-in, invalidated and token regenerated on sign-out.
- Rate limits: the `login` limiter (per login + IP, and per IP) and the `api` limiter in
  `AppServiceProvider`. Test that the next try after the limit gets 429.
- Passwords hashed (`hashed` cast), hidden from JSON, never logged. Default passwords force a change.
- CSRF: writes need the `X-XSRF-TOKEN` header (Sanctum). Cookies `http_only`, `same_site=lax`,
  `secure` in production.
- Redirects after login stay on the site and inside `/admin` (`nextPage` in `src/admin/auth/auth.js`).

### Injection
- SQL: only Eloquent and the query builder with bindings. Grep for `DB::raw`, `whereRaw`,
  `selectRaw`, `orderByRaw`, `DB::statement`, `DB::select`, `unprepared`. Any raw SQL takes bindings,
  never string-joined input. Test a payload such as `' OR 1=1 --` on the login.
- XSS: React escapes text. Grep for `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`;
  each must use only our own fixed text, never data from the API or the URL.
- Mass assignment: every model lists `$fillable`; `role`, `is_active` and passwords are set on purpose.
- Uploads: validated type and size; files go to Cloudinary, never to a public folder of ours. SVG can
  carry script: show it only through `<img>`.
- Headers and redirects: no user input in a `Location` header or a response header.
- Prompt (AI) injection: the site has no AI or LLM feature today. If one is added, treat every user
  text, file and web page as data, keep keys on the server, give the model no tools that change data
  without a person confirming, and test with instructions hidden in the input.

### Secrets and traces
- Nothing secret in `frontend/`: Vite only exposes `VITE_*` variables, and the site must not use any for
  secrets. Grep the `dist/` build for keys, passwords and `.env` values.
- No source maps in the production build.
- `.env` and `database.sqlite` never in git (check `git ls-files` and the history with `git log -S`).
- Error messages say what to do, never stack traces, paths or server names. `APP_DEBUG=false` in
  production, or every error shows the code and settings.
- Response headers: no `X-Powered-By`; `SecurityHeaders` middleware sets nosniff, frame and referrer
  rules. The session cookie is named after the app, not `laravel_session`.
- The browser always sees the `/api` paths it calls. That is normal and cannot be hidden; what must not
  leak is how the server is built and its settings.

### UI and UX
Run the script first, then look at its pictures yourself: it cannot judge if a page looks right.

```
cd frontend
npx vite build --outDir <temp>/dist --emptyOutDir
node ../.claude/skills/senior-qa/ux-check.mjs <temp>/dist super 1280 <temp>/pictures
```

Kinds: `super`, `partner` (one partner's pages), `admin`, `teacher`, `student`. Widths: 390 (phone), 768
(tablet), 1280 (desktop); 320 for a small phone. Run at most 4 at the same time. It uses its own Chrome
and fake data, so it never touches port 5173, the database or a real account. A new page goes into its
`PAGES`, and the data the page asks for into `answer`.

The script checks:
- **Overlap:** it opens every kind of menu on a page, hovers the cards beside it, and looks if anything
  covers it; then if a card covers the navbar while scrolling. Such a bug comes from stacking: a z-index
  counts only inside its nearest parent that is sticky, fixed, transformed or has a z-index. Fix the
  parent (`isolate` on the page area in `AdminLayout`, a z-index on the sticky parent), never with a
  bigger number on the menu.
- Menus open inside the screen, and Escape closes them.
- No sideways scroll; tab names not cut off.
- Phone: buttons at least 36px, better 44px, links 24px; text in fields 16px, or an iPhone zooms in.
- Text contrast 4.5:1 (3:1 when large); a name for screen readers on every button and link.
- No page errors, and no write that nobody asked for.

Check by hand, in a browser with fake answers:
- **Sign in and out:** the loader fills the whole screen from the tap, with no white strip at the right,
  no blank page between, and no popup over it. Logging out keeps the page as it was until the login.
- **Popups open once.** Each page and each skeleton draws its own layout, so a popup in a layout opens
  twice; it belongs outside the pages (`FirstPassword`).
- **Moving between pages:** no reload and no loader, the skeleton at once, the right tab lit, also after
  Back. No list shows the data of the page before.
- **Every state:** loading, empty, one, many, very long names, no logo, turned off, and a failed request
  with a message that says what to do. A failed save keeps what was typed.
- **Forms:** errors at their field, no double save on a double tap, the keyboard does not hide the button.
- **Keyboard:** Tab reaches everything in order, the focus is visible, and goes back after a popup.
- **Less motion** (`prefers-reduced-motion`): nothing slides or bounces.
- Same look for the same thing: button colours, radius, spacing, words.

Chrome's phone mode is not an iPhone: say in the report when Safari or a real phone was not tested.

### Deployment (only the server can fix these; list them in the report)
- `APP_ENV=production`, `APP_DEBUG=false`, `LOG_LEVEL=warning`, `SESSION_SECURE_COOKIE=true`,
  `SESSION_ENCRYPT=true`, HTTPS only.
- The web root is `backend/public`, never `backend/`, so `.env` cannot be downloaded.
- PHP `expose_php=Off`. The frontend host sends `X-Frame-Options: DENY` and `X-Content-Type-Options:
  nosniff` for the HTML pages too.
- Rotate any key or password that was ever pasted in chat.
