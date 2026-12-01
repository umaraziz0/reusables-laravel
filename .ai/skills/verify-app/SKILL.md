---
name: verify-reusables-laravel
description: Drive the reusables-laravel web app (Laravel + Inertia + Vue) in a real headless browser through Pest's browser plugin and capture proof. Use to verify a UI or HTTP behavior change works for a user, to reproduce a UI bug, or when another workflow (verify-implementation) asks for this project's verify skill.
---

# Verify reusables-laravel

The user-facing surface is the web app: auth (Fortify, with 2FA and passkeys), the dashboard, settings (profile, security, appearance), and the superadmin `/components` previews. Drive it with `pest-plugin-browser` (Playwright) through `vendor/bin/pest --agent`, wrapped by the helpers in `scripts/`. Secondary surfaces, not covered here: the private JSON API under `/api` (Sanctum + IP whitelist; drive with Pest feature tests) and artisan commands.

Paths below are relative to the repo root. `$S` is `.ai/skills/verify-reusables-laravel/scripts`.

## Launch

There is no long-lived server. Each `drive.sh` call boots its own in-process app server on `127.0.0.1:<random port>`, with `APP_ENV=testing`, the `reusables_laravel_testing` Postgres database (reset by `RefreshDatabase`), array mail, cache and sessions, and the assets in `public/build`.

1. Run `$S/launch.sh`. It runs `vp build` (skipped when `public/hot` shows a Vite dev server is running), then `doctor.sh`.
2. Ready = `doctor.sh` exits 0.

Never drive `https://reusables-laravel.test`. Herd serves it from the user's own `.env` database and session. Leave it alone.

Teardown: `$S/cleanup.sh <run-id>`.

## Doctor

Run `$S/doctor.sh` before the first drive, and again after any failed or surprising drive. It is read-only. It checks:

- `php artisan` runs, and the testing database answers.
- Playwright is installed.
- `public/build` is newer than `resources/js` and `resources/css`, and contains the `/components` pages.
- No other Pest process is running.
- No screenshots are left over in `tests/Browser/Screenshots`.

Exit 1 means do not drive. Fix what it names. A stale build is fixed by `launch.sh`.

## Isolation

Each drive gets its own port, browser and database transaction. However, every Pest process runs `migrate:fresh` on the shared `reusables_laravel_testing` database when it starts. Never run two drives, or a drive and the user's test suite, at the same time. `drive.sh` refuses while another Pest process is running.

## Drive

Write the Pest statements for one journey to a file, then run:

```bash
$S/drive.sh <run-id> <drive-name> <snippet.php> [guest|user|superadmin]
```

- **Run ID:** pick one per verification run, such as `2026-11-19-profile`. It names the evidence folder.
- **Snippet:** statements only. No `<?php` and no `use`, so fully qualify classes (`\App\Models\User`). A file, so apostrophes are safe.
- **Session state:** `$this->withSession([...])` as the snippet's first line reaches the browser session. `["auth.password_confirmed_at" => time()]` passes the password-confirmation gate on `/settings/security`.
- **Role:** the prelude runs `$this->seed()`, which seeds the roles plus `superadmin@example.com` (superadmin) and `test@example.com` (plain user), both with password `password` and a verified email. It then logs in as the chosen role. `guest` stays logged out. The default is `superadmin`.

Browser API, verified in this repo:

- **Navigate and set the viewport:** `visit("/settings/profile")`, then `->resize(1440, 900)` for desktop or `->resize(390, 844)` for mobile.
- **Act:**
  - `->click("Log in")` clicks by visible text or a CSS selector.
  - `->type("email", "...")` types into a field by name or id.
  - `->press("Save")` presses a button by its text.
- **Assert:** these auto-wait, so you don't need explicit waits for Inertia navigation.
  - `->assertPathIs("/dashboard")`
  - `->assertSee("text")`, which fails on text inside collapsed or hidden containers.
  - `->assertPresent("[data-test=logout-button]")`
  - `->assertNoJavaScriptErrors()`
- **Read state:** `$page->script("js expression")` returns the decoded value. Wrap it in `dump([...])`; the dump shows up in `<drive-name>.json` under `raw`.
- **Screenshot:** `->screenshot(fullPage: false, filename: "<drive-name>-<step>")`.
  - The filename must be flat, with no `/`.
  - Always use named arguments; a positional path throws a `TypeError`.
- **Pause:** `->wait(1)`, only when you need a CSS transition to finish. Always pass a number; `wait()` with no argument blocks.

Stable handles:

- **Form fields:** `id`/`name` attributes (`email`, `password`, `name`, `password_confirmation`).
- **Test hooks:** `data-test` attributes: `login-button`, `register-user-button`, `update-profile-button`, `update-password-button`, `delete-user-button`, `confirm-delete-user-button`, `sidebar-menu-button`, `logout-button`.
- **shadcn slots:** `data-slot` attributes: `breadcrumb`, `breadcrumb-page`, `collapsible-trigger`, `sidebar`.
- **Routes:** `php artisan route:list --except-vendor` lists app routes. Fortify adds `/login`, `/register`, `/forgot-password` and `/email/verify`.

## Evidence

Evidence goes to `tmp/verify-runs/<run-id>/`, which is gitignored and never deleted by cleanup. `drive.sh` writes:

- `<drive-name>.php`: what ran;
- `<drive-name>.json`: the result and any dumps;
- every screenshot.

Proof standards:

- Drive the real user path: log in through `/login` when login is what you are proving, and click the visible control. Use `actingAs` (the role prelude) only to skip setup that is not under test.
- Capture the action and the resulting state, not just the final screen. Take one screenshot before the action and one after, and `dump` the DOM state you assert on.
- Check side effects: after a mutation, `dump` the stored row (`\App\Models\User::query()->...`) inside the same snippet. The database rolls back when the drive ends.
- No mocks. Mail is the array mailer, so reach it from inside the snippet with `\Illuminate\Support\Facades\Mail::fake()` before the action and `Mail::assertSent(...)` after it.
- For UI changes, cover desktop (1440×900) and mobile (390×844), and look at every screenshot yourself.
- For colour changes, also check dark mode: click `Dark` in the appearance tabs on the same page you screenshot.

## Cleanup

Run `$S/cleanup.sh <run-id>` after the last drive and after every failed drive. It moves stray screenshots, for example `it_verify.png` from a failed assertion, into `tmp/verify-runs/<run-id>/leftovers/` and removes the empty `tests/Browser/Screenshots`. Pest stops its own server and browser when a drive exits, so there is nothing to kill. Never kill `php`, `node` or `playwright` by name.

`launch.sh` leaves a fresh `public/build` behind. That is the normal dev artifact, so leave it.

## Known harness gap: form submissions

Inertia form submissions (POST/PUT/PATCH/DELETE through `useForm` or `<Form>`) reach the server and change the database. The browser side never finishes:

- the submit button stays disabled (processing);
- the flash toast never appears;
- session changes, such as a login or registration, don't reach the next page, so the user is sent back to `/login`.

Seen on 2026-11-19 with `/login`, `/register` and `/settings/profile` under array, cookie and file session drivers. Reconfirmed on 2026-12-01 with login, profile save, account delete and password change. Root cause unknown.

Until it's fixed:

- Prove a mutation's side effect by dumping the stored row after `press`. Inside an assertion that waits, the row is already written.
- Prove login, registration and redirects with Pest feature tests (`tests/Feature/Auth`, `tests/Feature/Settings`). Report the browser journey as blocked with this reason. Don't report it as passing.

## Gotchas

- **Production builds:** `/components` returns 404 under `APP_ENV=production`, and a production build leaves the preview pages out. `launch.sh` builds with `.env`'s `APP_ENV=local`. Don't build with `APP_ENV=production` before driving previews.
- **Mobile sidebar:** at 390 px the sidebar is off-canvas, so `querySelectorAll` index lists change between viewports. The sidebar's "Form" group is itself a `collapsible-trigger`. Match elements by text, not index.
- **Collapsed sidebar groups:** the Form group starts collapsed, so `assertSee("Input Field")` fails on a page where the item is only inside it.
- **Fresh context per visit:** every `visit()` opens a new browser context with no cookies or localStorage, so the theme and cookies don't carry over between calls. Click `Dark` on each page you check. Navigate within one page (`$page->navigate("/path")` or clicks) when state has to carry over.
- **Dev server is ignored:** drives always load `public/build` (the prelude ignores `public/hot`). On 2026-11-19 the dev-server assets broke every AppLayout page with `No 'queryClient' found in Vue context`. `AppLayout.vue` renders `VueQueryDevtools` without `VueQueryPlugin` installed, and the devtools only run in dev builds. That is a product bug, not a harness one.
- **Transitions:** chevrons and similar animate. Read computed `rotate` after `->wait(1)`, not right after the click.
- **Failed assertions:** they leave `tests/Browser/Screenshots/it_verify.png` behind. Run `cleanup.sh`.

## Feature map

[`features/README.md`](features/README.md) indexes the user-facing features with a drive recipe for each. When a change touches a mapped feature, cover every entry point listed for it.

Keep the map current with `/maintain-verification-skill`.
