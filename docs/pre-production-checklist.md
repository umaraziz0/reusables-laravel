- Updated At: 2026-12-29 01:06:13
- Reviewed By: anthropic/claude-opus-5-6-low

# Pre-Production Checklist

A go/no-go gate to run **before any system goes live**. Covers security, monitoring,
reliability, and config hygiene. Designed to be copied into any of three project shapes and
ticked off prior to a production deploy.

It is aligned to **[OWASP ASVS v5.0.0](https://github.com/OWASP/ASVS)** (target **Level 2**) and
the **[OWASP Top 10 (2021)](https://owasp.org/Top10/)**. Each item cites the relevant ASVS
v5.0.0 chapter and a concrete way to verify it — a command, a config key, or a file to inspect.
These are chapter-level pointers, not claims that every requirement in that chapter is satisfied.
Release evidence should record exact `v5.0.0-X.Y.Z` requirement identifiers where applicable.

> This is a baseline, not a substitute for a real security review or pen test on
> high-risk systems. Adapt levels: L1 = minimum, L2 = standard for apps handling user data,
> L3 = high-value / regulated.

> **Keep completed copies private.** Do not commit ticked boxes, waivers, hostnames or other
> details of a live system to a public repository.

## How to use

1. Projects made from this template already have this file. For other projects, copy it to
   `docs/pre-production-checklist.md`. If the repository is public, fill in a private copy instead.
2. Delete items tagged for stacks you don't use.
3. Tick every remaining box before cutting the release. An unchecked box is a blocker until
   explicitly waived and recorded.

## Tag legend

| Tag     | Applies to                          |
| ------- | ----------------------------------- |
| `[ALL]` | Every project type                  |
| `[FE]`  | Frontend — Nuxt / Astro             |
| `[BE]`  | Backend — Laravel API               |
| `[FS]`  | Fullstack — Laravel + Inertia + Vue |

`[FS]` items often cite exact file paths from the `reusables` starter template. `[FE]`/`[BE]`
notes give the generic equivalent. Most concerns apply to every stack — the **verify step**
differs, so the Laravel command is inline and the frontend equivalent is noted where they diverge.

---

## ⚡ Quick gate (the rushed reviewer's pre-flight)

- [ ] Debug mode **off**, `APP_ENV=production`, generic error pages — no stack traces to clients.
- [ ] All secrets rotated, not in the repo, injected from vault/CI env.
- [ ] HTTPS enforced everywhere; HSTS + security headers present.
- [ ] Auth throttled, authorization enforced server-side, rate limits live.
- [ ] Error tracking + monitoring + alerting confirmed receiving live data.
- [ ] Dependency audit clean; secret scanning green in CI.
- [ ] DB backups scheduled **and a restore has actually been tested**.

If any of these is unchecked, do not deploy. The full list below is the real gate.

---

## 1. Secrets & configuration

- [ ] **No secrets committed** `[ALL]` — `.env`, key files, and tokens are gitignored, never in history.
  - _ASVS:_ V13 (L1)
  - _Verify:_ `git ls-files | grep -E '\.env$|\.pem$|id_rsa'` returns nothing; scan history with `gitleaks detect`.
- [ ] **Secrets injected at runtime** `[ALL]` — production secrets come from a vault / CI secret store, not baked into images or the repo.
  - _ASVS:_ V13 (L2)
  - _Verify:_ inspect deploy config; confirm `.env` on server is provisioned by the platform, not committed.
- [ ] **Debug disabled** `[BE]` `[FS]` — `APP_DEBUG=false` so stack traces never leak.
  - _ASVS:_ V13 (L1)
  - _Verify:_ `php artisan config:show app.debug` → `false`; `php artisan config:show app.env` → `production`.
- [ ] **App key set** `[BE]` `[FS]` — `APP_KEY` generated and stable (rotating it invalidates encrypted data/sessions).
  - _ASVS:_ V11 (L1)
  - _Verify:_ run `php artisan tinker --execute='throw_if(blank(config("app.key")), RuntimeException::class, "APP_KEY is not configured.");'`; a successful exit confirms the key is present without printing it.
- [ ] **Frontend env hygiene** `[FE]` — public/runtime-exposed vars contain **no** secrets. Anything in Nuxt `runtimeConfig.public` or `PUBLIC_*` (Astro) ships to the browser.
  - _ASVS:_ V13 (L1)
  - _Verify:_ grep built output (`.output`/`dist`) for API keys; keep server-only keys in `runtimeConfig` (non-public) / server endpoints.

## 2. Transport & TLS

- [ ] **HTTPS enforced** `[ALL]` — HTTP redirects to HTTPS; no mixed content.
  - _ASVS:_ V12 (L1)
  - _Verify:_ `curl -sI http://your-domain` returns a redirect with a `Location: https://...` header (normally 301 or 308). `[FS]` set `URL::forceScheme('https')` / trust proxies behind a load balancer.
- [ ] **HSTS enabled** `[ALL]` — `Strict-Transport-Security` with a long max-age.
  - _ASVS:_ V12 (L2)
  - _Verify:_ `curl -sI https://your-domain | grep -i strict-transport-security` shows `max-age` of at least 31536000; require `includeSubDomains` only after every subdomain supports HTTPS.
- [ ] **Modern TLS only** `[ALL]` — TLS ≥ 1.2, no weak ciphers.
  - _ASVS:_ V12 (L2)
  - _Verify:_ run [SSL Labs](https://www.ssllabs.com/ssltest/) → grade A or better.

## 3. HTTP security headers & CSP

- [ ] **Content-Security-Policy present** `[ALL]` — restrictive policy, avoid `unsafe-inline`/`unsafe-eval` where feasible (use nonces).
  - _ASVS:_ V3 (L2)
  - _Verify:_ `[FS]` `app/Http/Middleware/SecurityHeaders.php` (CSP + nonce). `[FE]` Nuxt `routeRules`/`nuxt-security`, Astro middleware/host headers. Check at [securityheaders.com](https://securityheaders.com).
- [ ] **Hardening headers set** `[ALL]` — `X-Content-Type-Options: nosniff`, `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy`, `Permissions-Policy`.
  - _ASVS:_ V3 (L1)
  - _Verify:_ `curl -sI https://your-domain` shows each header.

## 4. CORS

- [ ] **CORS locked down** `[ALL]` — explicit allowed origins; never `*` together with credentials.
  - _ASVS:_ V4 (L2)
  - _Verify:_ `[BE]` `[FS]` `config/cors.php` — `allowed_origins` is an explicit list, `supports_credentials` only with named origins. `[FE]` requests go through a server proxy/known API origin.

## 5. Authentication

- [ ] **Strong auth policy** `[ALL]` — password length/strength rules, no default/seeded credentials in prod.
  - _ASVS:_ V6 (L1)
  - _Verify:_ review password validation rules; confirm seeders with default users are not run in prod.
- [ ] **Login throttled** `[BE]` `[FS]` — brute-force protection on auth endpoints.
  - _ASVS:_ V6 (L2)
  - _Verify:_ `[FS]` Fortify throttling in `app/Providers/FortifyServiceProvider.php`; CAPTCHA via `app/Actions/Auth/ValidateCaptcha.php`. Check `php artisan route:list --path=login` for `throttle` middleware.
- [ ] **2FA available** `[ALL]` — for admin/privileged accounts at minimum.
  - _ASVS:_ V6 (L2)
  - _Verify:_ 2FA routes enabled and tested. `[FS]` Fortify 2FA features in `config/fortify.php`.
- [ ] **Secure password reset** `[ALL]` — single-use, expiring tokens; no user enumeration in responses.
  - _ASVS:_ V6 (L2)
  - _Verify:_ reset flow returns a generic message regardless of whether the email exists.

## 6. Session & token management

- [ ] **Hardened cookies** `[ALL]` — `Secure` + `HttpOnly` + `SameSite` on session cookies.
  - _ASVS:_ V7 (L1)
  - _Verify:_ `[BE]` `[FS]` `config/session.php` → `secure=true`, `http_only=true`, `same_site=lax|strict`. Confirm `Set-Cookie` flags via `curl -sI`.
- [ ] **Session timeout** `[ALL]` — idle/absolute timeout configured; logout invalidates server-side.
  - _ASVS:_ V7 (L2)
  - _Verify:_ `php artisan config:show session.lifetime`; confirm logout flushes the session.
- [ ] **Token expiry & rotation** `[BE]` `[FS]` — API tokens expire; refresh/rotation in place for long-lived access.
  - _ASVS:_ V9 (L2)
  - _Verify:_ Sanctum `expiration` set in `config/sanctum.php`; revoked tokens rejected.

## 7. Authorization & access control

- [ ] **Server-side authorization** `[ALL]` — policies/gates enforced on every protected action; default-deny.
  - _ASVS:_ V8 (L1)
  - _Verify:_ `[BE]` `[FS]` route `can:`/policy middleware, Spatie permission checks. `[FE]` client-side route guards are UX only — never the sole gate.
- [ ] **No IDOR** `[ALL]` — object access is scoped to the current user/tenant; IDs are authorized, not just authenticated.
  - _ASVS:_ V8 (L2)
  - _Verify:_ spot-check that fetching another user's resource by ID returns 403/404.
- [ ] **Admin surfaces protected** `[ALL]` — admin routes/dashboards behind auth + role checks (Horizon, Pulse, Telescope, Nova, etc.).
  - _ASVS:_ V8 (L2)
  - _Verify:_ `php artisan route:list --path=horizon` etc. shows auth middleware; gates defined.

## 8. Input validation & output encoding

- [ ] **Server-side validation** `[BE]` `[FS]` — all input validated via FormRequests/rules; never trust the client.
  - _ASVS:_ V2 (L1)
  - _Verify:_ controllers use FormRequest classes; review validation coverage.
- [ ] **Mass assignment guarded** `[BE]` `[FS]` — models declare `$fillable` (or guarded), no blind `Model::create($request->all())`.
  - _ASVS:_ V2 (L2)
  - _Verify:_ grep models for `$fillable`; audit `->all()` usages.
- [ ] **Output encoded / no injection sinks** `[ALL]` — escape output, audit `v-html`, no `eval`, parametrized DB queries only.
  - _ASVS:_ V1 (L1)
  - _Verify:_ `grep -rn "v-html" resources/` and justify each; `grep -rn "DB::raw\|whereRaw"` and confirm no unbound user input. `[FE]` audit `v-html`/`set:html`/`innerHTML`.

## 9. CSRF

- [ ] **CSRF protection on state-changing requests** `[ALL]`.
  - _ASVS:_ V3 (L1)
  - _Verify:_ `[FS]` Laravel default (web middleware in `bootstrap/app.php`) + Inertia sends `XSRF-TOKEN`. `[BE]` stateless token APIs (Sanctum) are exempt — document the boundary; SPA-cookie auth must keep CSRF. `[FE]` mutating calls send a CSRF token and rely on `SameSite` cookies.

## 10. Rate limiting & bot abuse

- [ ] **API & auth rate limits** `[ALL]` — throttling on public and sensitive endpoints.
  - _ASVS:_ V2 (L2)
  - _Verify:_ `[BE]` `[FS]` `RateLimiter::for('api', ...)` in `app/Providers/AppServiceProvider.php`; `php artisan route:list` shows `throttle:` middleware. `[FE]` rate limit at the edge/CDN/WAF.
- [ ] **Bot protection on sensitive forms** `[ALL]` — CAPTCHA/Turnstile on login, signup, contact.
  - _ASVS:_ V2 (L2)
  - _Verify:_ `[FS]` `app/Actions/Auth/ValidateCaptcha.php`; confirm the key/secret env is set in prod.

## 11. File upload handling

- [ ] **Uploads validated & isolated** `[BE]` `[FS]` — restrict type/size, store outside webroot, never serve user files as executable.
  - _ASVS:_ V5 (L1)
  - _Verify:_ review upload validation rules and disk config; confirm public disk doesn't expose raw uploads with guessable names. Scan user-facing uploads if applicable.

## 12. Dependency & supply-chain security

- [ ] **No known-vulnerable dependencies** `[ALL]`.
  - _ASVS:_ V13 (L2)
  - _Verify:_ `composer audit` (`[BE]`/`[FS]`) and `pnpm audit` / `npm audit` (`[FE]`/`[FS]`) report no high/critical.
- [ ] **Lockfiles committed** `[ALL]` — `composer.lock`, `pnpm-lock.yaml` pinned.
  - _ASVS:_ V13 (L1)
  - _Verify:_ `git ls-files | grep -E 'composer.lock|pnpm-lock.yaml'`.
- [ ] **Automated updates + secret scanning** `[ALL]` — Dependabot/Renovate on; CI scans for leaked secrets.
  - _ASVS:_ V13 (L2)
  - _Verify:_ `[FS]` `.github/dependabot.yml` present; `.github/workflows/ci.yml` runs Betterleaks secret scanning.

## 13. Data protection & privacy

- [ ] **PII redacted in logs** `[ALL]` — passwords, tokens, card/PII never written to logs.
  - _ASVS:_ V14 (L2)
  - _Verify:_ `[FS]` `app/Actions/Logging/RedactSensitiveData.php` wired into the logging pipeline; sample a recent log line.
- [ ] **Encryption at rest for sensitive fields** `[BE]` `[FS]` — encrypt sensitive columns; DB/disk encryption where required.
  - _ASVS:_ V11 / V14 (L2)
  - _Verify:_ encrypted casts on sensitive model attributes; storage/DB encryption enabled at the infra layer.
- [ ] **Retention & privacy** `[ALL]` — data retention/deletion policy honored (GDPR/regional), backups encrypted.
  - _ASVS:_ V14 (L3)
  - _Verify:_ confirm deletion/export flows; backup encryption enabled.

## 14. Logging & audit

- [ ] **Structured, centralized logs** `[ALL]` — appropriate log level for prod; logs shipped/retained.
  - _ASVS:_ V16 (L2)
  - _Verify:_ `php artisan config:show logging.default`; confirm prod channel isn't `single`/`debug`.
- [ ] **Security & audit events captured** `[BE]` `[FS]` — auth, privilege changes, and sensitive actions logged.
  - _ASVS:_ V16 (L2)
  - _Verify:_ `[FS]` `app/Actions/Logging/` suite (`LogSecurity`, `LogAudit`, `WriteLog`, `Concerns/GathersLogContext`) invoked on those events.
- [ ] **No secrets in logs** `[ALL]` — see redaction (§13).
  - _ASVS:_ V16 (L2)
  - _Verify:_ grep recent logs for token/password patterns → none.

## 15. Monitoring & observability

- [ ] **Error tracking live** `[ALL]` — exceptions reach a tracker and are confirmed arriving.
  - _ASVS:_ V16 (ops, L2)
  - _Verify:_ `[BE]` `[FS]` Nightwatch configured (`.env.example` Nightwatch block: token, sample rates, log level, and ignore flags). `[FE]` Sentry (or equivalent) DSN set **and source maps uploaded**; trigger a test error and confirm it lands.
- [ ] **APM / performance monitoring** `[BE]` `[FS]` — request, queue, and slow-query visibility.
  - _ASVS:_ ops (L2)
  - _Verify:_ Pulse/Telescope/Horizon dashboards reachable and recording; checks registered in `app/Providers/HealthServiceProvider.php` are green.
- [ ] **Uptime checks & alerting** `[ALL]` — external uptime monitor + alert routing (on-call/Slack/email).
  - _ASVS:_ ops (L2)
  - _Verify:_ uptime monitor hitting a health endpoint; job-failure alerts wired (`[FS]` failed-job notification emails in `.env`); send a test alert.

## 16. Error handling

- [ ] **No leaked internals** `[ALL]` — production shows generic error pages, no stack traces/SQL to the client.
  - _ASVS:_ V2 (L1)
  - _Verify:_ `[BE]` `[FS]` `APP_DEBUG=false`; custom `404`/`500` pages exist. `[FE]` error pages don't echo raw API errors.

## 17. Performance & scaling readiness

- [ ] **Production caches built** `[BE]` `[FS]` — config/route/view/event caches generated on deploy.
  - _ASVS:_ ops
  - _Verify:_ deploy separately runs `php artisan config:cache`, `php artisan route:cache`, `php artisan view:cache`, and `php artisan event:cache`; `php artisan about` reflects cached state.
- [ ] **Workers supervised** `[BE]` `[FS]` — queue workers/Horizon (and Octane if used) run under a process supervisor with restart-on-failure.
  - _ASVS:_ ops
  - _Verify:_ supervisor/systemd config present; Horizon shows active supervisors.
- [ ] **Queue workers forked** `[BE]` `[FS]` — on Linux hosts, `tevkert/queue-prefork` forks Horizon's master, supervisors and workers from one template, so they share compiled code.
  - _ASVS:_ ops
  - _Verify:_ `php artisan queue-prefork:doctor` exits 0 on the host; after `php artisan horizon:terminate`, `php artisan queue-prefork:status` shows `prefork` and the `QueuePreforkCheck` health check is green. If anything misbehaves, set `QUEUE_PREFORK=false`, run `php artisan config:cache` and restart Horizon to roll back to stock workers.
- [ ] **DB & N+1 sane** `[BE]` `[FS]` — indexes on hot columns, no obvious N+1 on key pages.
  - _ASVS:_ ops
  - _Verify:_ review slow-query log / Telescope; add indexes for frequent filters.
- [ ] **Assets built & optimized** `[FE]` `[FS]` — minified production build, no dev server in prod.
  - _ASVS:_ ops
  - _Verify:_ `pnpm build` produces the manifest; CDN/cache headers on static assets.

## 18. Backups & disaster recovery

- [ ] **Backups scheduled** `[ALL]` — automated DB (and file) backups with a last-success timestamp.
  - _ASVS:_ ops (L2)
  - _Verify:_ backup job scheduled; confirm the most recent run succeeded.
- [ ] **Restore tested** `[ALL]` — a restore has actually been performed, not just assumed.
  - _ASVS:_ ops (L2)
  - _Verify:_ document the last successful restore drill.
- [ ] **Deployment-safe migrations & recovery plan** `[BE]` `[FS]` — schema changes use an expand/contract sequence, remain compatible with the previous and next app releases, and preserve data during recovery.
  - _ASVS:_ ops
  - _Verify:_ in staging, deploy both adjacent app versions against the transitional schema; exercise the forward-fix and app rollback runbooks. Use `down()` only when it is explicitly safe and non-destructive.

## 19. CI/CD & deploy hygiene

- [ ] **Green pipeline gates deploy** `[ALL]` — tests, static analysis, and linters must pass before merge/deploy.
  - _ASVS:_ V13 (L2)
  - _Verify:_ `[FS]` `.github/workflows/ci.yml` runs Pest, PHPStan/Larastan, Pint/Rector, frontend typecheck, lint. `[FE]` typecheck + lint + build in CI.
- [ ] **Protected main branch** `[ALL]` — required reviews/status checks; no force-push to prod branch.
  - _ASVS:_ V13 (L2)
  - _Verify:_ branch protection rules enabled on the repo.
- [ ] **No secrets in pipeline logs** `[ALL]`.
  - _ASVS:_ V13 (L1)
  - _Verify:_ CI secrets masked; review a recent build log.
- [ ] **Post-deploy verification gates completion** `[ALL]` — a deploy is not complete until production health, critical flows, migrations, workers, and scheduled jobs are confirmed.
  - _ASVS:_ ops
  - _Verify:_ run health/readiness checks and production-safe smoke tests; confirm migration status, queue workers, and scheduler heartbeat. Define abort and rollback criteria before deploy.

## 20. Infrastructure hardening

- [ ] **Minimal attack surface** `[ALL]` — only required ports open; server patched; least-privilege DB user.
  - _ASVS:_ V13 (L2)
  - _Verify:_ firewall rules reviewed; DB user lacks superuser/DDL beyond need.
- [ ] **Sensitive paths not web-served** `[ALL]` — `.env`, `.git`, storage internals unreachable over HTTP.
  - _ASVS:_ V13 (L1)
  - _Verify:_ `curl -sI https://your-domain/.env` and `/.git/config` return 403/404.
- [ ] **Edge protection** `[ALL]` — WAF/CDN rate limiting and DDoS protection in front of the app where applicable.
  - _ASVS:_ ops (L2)
  - _Verify:_ confirm traffic flows through the CDN/WAF; baseline rules enabled.

---

Target ASVS level: L2
