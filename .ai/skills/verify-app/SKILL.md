---
name: verify-app
description: Drive this project's web app (Laravel + Inertia + Vue) in a real headless browser through Pest's browser plugin, or call its API on a seeded server, and capture proof. Use to verify a UI, HTTP or API behavior change works for a user, to reproduce a UI bug, or when another workflow (verify-implementation) asks for this project's verify skill.
---

# Verify the app

The user-facing surface is the web app: auth (Fortify, with 2FA and passkeys), the dashboard and app sidebar, settings (profile, security, appearance), the web error pages, and the superadmin `/components` previews. Drive it with `pest-plugin-browser` (Playwright) through `vendor/bin/pest --agent`, wrapped by the helpers in `scripts/`. The private JSON API under `/api` (Sanctum token + IP whitelist) is called with curl against a seeded server: see [API](#api). Artisan commands are run directly.

Paths below are relative to the repo root. `$S` is `.ai/skills/verify-app/scripts`.

## Launch

There is no long-lived server. Each `drive.sh` call boots its own in-process app server on `127.0.0.1:<random port>`, with `APP_ENV=testing`, the Postgres testing database named by `DB_DATABASE` in `phpunit.xml` (reset by `RefreshDatabase`), array mail, cache and sessions, and the assets in `public/build`.

1. Run `$S/launch.sh`. It runs `vp build` every time, even while a Vite dev server is running, then `doctor.sh`. A failed build prints the end of its log and the log's path.
2. Ready = `doctor.sh` exits 0.

Never drive the Herd site (`https://<project-folder>.test`; `herd sites` lists it). Herd serves it from the user's own `.env` database and session. Leave it alone.

Teardown: `$S/cleanup.sh <run-id>`.

## Doctor

Run `$S/doctor.sh` before the first drive, and again after any failed or surprising drive. It is read-only. It checks:

- `php artisan` runs, and the testing database answers.
- Playwright is installed.
- `public/build` is newer than `resources/js` and `resources/css`, and contains the `/components` pages.
- No other Pest process is running, and no stale drive lock (`tmp/verify-runs/.drive.lock`) is left behind.
- No screenshots are left over in `tests/Browser/Screenshots`.

Exit 1 means do not drive. Fix what it names. A stale build is fixed by `launch.sh`.

## Isolation

Each drive gets its own port, browser and database transaction. However, every Pest process runs `migrate:fresh` on the shared testing database when it starts. Never run two drives, or a drive and the user's test suite, at the same time. `drive.sh` takes the lock `tmp/verify-runs/.drive.lock` for the whole drive and refuses while another drive holds it or another Pest process is running. A drive killed with `SIGKILL` leaves the lock behind; `doctor.sh` reports it.

## Drive

Write the Pest statements for one journey to a file, then run:

```bash
$S/drive.sh <run-id> <drive-name> <snippet.php> [guest|user|superadmin]
```

- **Run ID:** pick one per verification run, such as `2026-11-19-profile`. It names the evidence folder.
- **Snippet:** statements only. No `<?php` and no `use`, so fully qualify classes (`\App\Models\User`). A file, so apostrophes are safe.
- **Session state:** `$this->withSession([...])` as the snippet's first line reaches the browser session. `["auth.password_confirmed_at" => time()]` passes the password-confirmation gate on `/settings/security`.
- **Role:** the prelude runs `$this->seed()`, which seeds the roles plus `superadmin@example.com` (superadmin) and `test@example.com` (plain user), both with password `placeholder` and a verified email. It then logs in as the chosen role. `guest` stays logged out. The default is `superadmin`.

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
- **Test hooks:** `data-test` attributes: `login-button`, `register-user-button`, `update-profile-button`, `update-password-button`, `delete-user-button`, `confirm-delete-user-button`, `confirm-password-button`, `sidebar-menu-button`, `logout-button`.
- **Slots:** `data-slot` attributes: `breadcrumb`, `breadcrumb-page`, `collapsible-trigger`, `sidebar` (desktop only).
- **Sidebar:** `[data-sidebar="trigger"]` opens the sidebar. On mobile the open drawer is `[data-mobile="true"]`.
- **Component state:** ui-sdk components expose state as `data-open`, `data-checked`, `data-disabled` and ARIA attributes such as `aria-checked`, not `data-state`. The app sidebar is the exception: `[data-slot=sidebar]` has `data-state` `expanded` or `collapsed`.
- **Routes:** `php artisan route:list --except-vendor` lists app routes. Fortify adds `/login`, `/register`, `/forgot-password` and `/email/verify`.

## Evidence

Evidence goes to `tmp/verify-runs/<run-id>/`, which is gitignored and never deleted by cleanup. `drive.sh` writes:

- `<drive-name>.php`: what ran;
- `<drive-name>.json`: the result and any dumps;
- every screenshot.

After looking at each screenshot, add a line for it to `tmp/verify-runs/<run-id>/screenshots.md`: `- <file>.png: <what it shows and proves>`. End the verification report with this index, path and captions included, so later steps such as choosing PR images pick from the captions instead of opening the images again.

Proof standards:

- Drive the real user path: log in through `/login` when login is what you are proving, and click the visible control. Use `actingAs` (the role prelude) only to skip setup that is not under test.
- Capture the action and the resulting state, not just the final screen. Take one screenshot before the action and one after, and `dump` the DOM state you assert on.
- Check side effects: after a mutation, `dump` the stored row (`\App\Models\User::query()->...`) inside the same snippet. The database rolls back when the drive ends.
- No mocks. Mail is the array mailer, so reach it from inside the snippet with `\Illuminate\Support\Facades\Mail::fake()` before the action and `Mail::assertSent(...)` after it.
- For UI changes, cover desktop (1440×900) and mobile (390×844), and look at every screenshot yourself.
- For colour changes, also check dark mode: click `Dark` in the appearance control on the same page you screenshot.

## Cleanup

Run `$S/cleanup.sh <run-id>` after the last drive and after every failed drive. It moves stray screenshots, for example `it_verify.png` from a failed assertion, into `tmp/verify-runs/<run-id>/leftovers/` and removes the empty `tests/Browser/Screenshots`. Pest stops its own server and browser when a drive exits, so there is nothing to kill. Never kill `php`, `node` or `playwright` by name.

`launch.sh` leaves a fresh `public/build` behind. That is the normal dev artifact, so leave it.

## Form submissions and the CSP

Inertia form submissions complete in drives: the redirect is followed, the flash toast shows and login sessions stick. This depends on `SecurityHeaders` leaving out the CSP `upgrade-insecure-requests` directive under `APP_ENV=testing`. With it, Chromium upgrades the 303 redirect to HTTPS on the plain-HTTP test server, re-sends the POST, and the submit button stays disabled. If submits hang again, check the CSP header of the page first. `tests/Browser/Settings/ProfileUpdateTest.php` guards this.

## Gotchas

- **Production builds:** `/components` returns 404 under `APP_ENV=production`, and a production build leaves the preview pages out. `launch.sh` builds with `.env`'s `APP_ENV=local`. Don't build with `APP_ENV=production` before driving previews.
- **Mobile sidebar:** at 390 px the sidebar is off-canvas, so `querySelectorAll` index lists change between viewports. The sidebar's "Charts" and "Form" groups are themselves `collapsible-trigger`s. Match elements by text, not index.
- **Collapsed sidebar groups:** the Charts and Form groups start collapsed except on their own pages (`/components/charts/*`, `/components/form/*`), so `assertSee("Input Field")` fails elsewhere.
- **Fresh context per visit:** every `visit()` opens a new browser context with no cookies or localStorage, so the theme and cookies don't carry over between calls. Click `Dark` on each page you check. Navigate within one page (`$page->navigate("/path")` or clicks) when state has to carry over.
- **A login outlives its page:** after a login in the snippet, the next `visit()` is still signed in, even though its browser context is new. Log out through the user menu before driving a guest page.
- **Debug is off:** the drive server sets `app.debug` to `false` for every request, so server errors show the app's error page, not the debug screen. Read the exception in `storage/logs`.
- **Dev server is ignored:** drives always load `public/build` (the prelude ignores `public/hot`), so a running `vp dev` never changes what a drive sees. Rebuild with `launch.sh` after changing frontend code.
- **Transitions:** chevrons and similar animate. Read computed `rotate` after `->wait(1)`, not right after the click.
- **Text matches the first element:** `press("text")` and `click("text")` can land on a heading with the same text instead of the button. On `/components/data-mutation`, `press("Create user")` does not submit. When a label repeats, use a selector such as `button[type=submit]` or a `data-test` hook.
- **Media emulation:** the browser plugin emulates only the colour scheme (`inDarkMode()`). It cannot set `prefers-reduced-motion` or other media features, so cover reduced-motion behaviour with a unit test and say in the report that no drive covers it.
- **Failed assertions:** they leave `tests/Browser/Screenshots/it_verify.png` behind. Run `cleanup.sh`.

## API

`$S/api-server.sh up` creates `<database>_verify`, migrates and seeds it (`superadmin@example.com`, `test@example.com` and the demo users), and serves `http://127.0.0.1:8765/api` with `APP_ENV=staging`, so the IP whitelist runs as on a server, and `API_ALLOWED_IPS=127.0.0.1`. The Herd site and your `.env` database are untouched.

1. Run `$S/api-server.sh up`.
2. Issue a token with every ability: `T=$(env $($S/api-server.sh env) php artisan tinker --execute 'echo App\Models\User::query()->where("email", "superadmin@example.com")->sole()->createToken("verify", array_column(App\Enums\Ability\UserAbility::cases(), "value"))->plainTextToken;')`. Pass fewer abilities to check a refusal.
3. Call it: `curl -s -H "Authorization: Bearer $T" -H 'Accept: application/json' http://127.0.0.1:8765/api/users`.
4. Change state for a scenario with `env $($S/api-server.sh env) php artisan tinker --execute '...'`, and check the expected numbers with `$S/api-server.sh sql "<query>"`.
5. Run `$S/api-server.sh down` after the last call and after a failed run. It stops the server and drops the database.

- **One at a time:** `up` refuses while `tmp/verify-runs/.api-server` exists. A crashed run leaves it behind; `down` clears it.
- **psql:** found on `PATH`, else in Postgres.app, Homebrew's `libpq` or DBngin. Set `PSQL=/path/to/psql` otherwise.
- **Rate limit:** `php -S` serves one request at a time, so going over the limit by hand is too slow. Cover a 429 with a feature test that lowers the limit.
- **Server errors:** debug is off, so read the exception in `tmp/verify-runs/api-server.log` or `storage/logs`.

## Feature map

[`features/README.md`](features/README.md) indexes the user-facing features with a drive recipe for each. When a change touches a mapped feature, cover every entry point listed for it.

Keep the map current with `/maintain-verification-skill`.
