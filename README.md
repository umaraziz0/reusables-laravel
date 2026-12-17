# Laravel & Vue Reusables

![CI](https://github.com/umaraziz0/reusables-laravel/actions/workflows/ci.yml/badge.svg)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

An opinionated starter kit & collection of reusable components etc for Laravel / Vue projects.

## Table of Contents

- [Project Specifications](#project-specifications)
- [Installation](#installation)
- [Development](#development)
- [Component Library](#component-library)
- [Architecture \& Data Transfer Pattern](#architecture--data-transfer-pattern)
- [Contributing](#contributing)
- [CI/CD Workflow](#cicd-workflow)
- [Security \& CORS](#security--cors)
- [Version Release \& Changelog](#version-release--changelog)
- [License](#license)

<br />

## Project Specifications

### Frontend

#### Main

- [Node.js](https://nodejs.org/) v26 or later
- [pnpm](https://pnpm.io/) v12 - package manager
- [TypeScript](https://www.typescriptlang.org/) v6
- [Vue](https://vuejs.org/) v3
- [Inertia.js](https://inertiajs.com/) v3
- [Tailwind CSS](https://tailwindcss.com/) v4
- [Vite](https://vite.dev/) v8 - module bundler

#### Styles

- [ui-sdk](https://ui-sdk.dev/) - unstyled component behavior: keyboard, focus, ARIA and popups
- [shadcn/ui](https://ui.shadcn.com/) - component styles, from the php-vue kit in [shadcn/laravel-starter-kits](https://github.com/shadcn/laravel-starter-kits) (with [class-variance-authority](https://cva.style/), [cn](https://github.com/shadcn-ui/cn) and [tw-animate-css](https://github.com/Wombosvideo/tw-animate-css))
- [Lucide](https://lucide.dev/) - icons

#### Utilities

- [VueUse](https://vueuse.org/) - various utilities & composables
- [Day.js](https://day.js.org/) - date utility & formatting library

#### Linting & Formatting

- [Vite+](https://viteplus.dev/guide) - unified frontend formatter and linter, using the [@cloudflare/oxlint-config](https://github.com/cloudflare/oxlint-config) preset, [landmines](https://github.com/interfere-inc/landmines) test-honesty rules, and security checks ([security](https://github.com/eslint-community/eslint-plugin-security), [no-secrets](https://github.com/nickdeis/eslint-plugin-no-secrets) and [no-unsanitized](https://github.com/mozilla/eslint-plugin-no-unsanitized) as Oxlint JS plugins)
- [Vize](https://vizejs.dev/) - Vue SFC compilation (Vite plugin) and `.vue` type checking through the TypeScript 7.1 content mapper

#### Data Fetching

- [Inertia deferred props](https://inertiajs.com/docs/v3/data-props/deferred-props) and [`WhenVisible`](https://inertiajs.com/docs/v3/data-props/load-when-visible) - dashboard widgets that load in parallel after the page renders, or only once scrolled into view (see the Data Fetching component preview)

#### Components

- [vue-turnstile](https://github.com/ruigomeseu/vue-turnstile) - Vue wrapper for Cloudflare Turnstile captcha
- [vue-echarts](https://vue-echarts.dev/) - Vue wrapper for [Apache ECharts](https://echarts.apache.org/), behind the chart components (see the Charts component previews)

#### Others

- [Lefthook](https://github.com/evilmartians/lefthook) - git hooks & staged file processing (format, lint, commitlint)
- [commitlint](https://commitlint.js.org/) - enforces Conventional Commits on `commit-msg`
- [Betterleaks](https://github.com/betterleaks/betterleaks) - secret scanning on pre-commit (staged diff, via Lefthook) and in CI
- [Changesets](https://changesets.dev) - one release note per PR, collected into versioned releases & changelog via GitHub Actions

### Backend

- [PHP](https://www.php.net/) 8.6
- [Laravel](https://laravel.com/) v13
- [PostgreSQL](https://www.postgresql.org/) v18
- [Redis](https://redis.io/) - cache (`CACHE_STORE=redis`), queues, Horizon

#### Core

- [Laravel Fortify](https://laravel.com/docs/fortify) - headless authentication (login, registration, password reset, email verification, 2FA, passkeys via [`@laravel/passkeys`](https://www.npmjs.com/package/@laravel/passkeys))
- [Laravel Essentials](https://github.com/nunomaduro/essentials) - better Laravel default configs
- [Laravel Permission](https://spatie.be/docs/laravel-permission/v8/introduction) - simple roles & permissions package
- [Laravel Wayfinder](https://github.com/laravel/wayfinder) - BE to FE routing (replaces Ziggy in older Laravel versions)
- [Laravel Sanctum](https://laravel.com/docs/13.x/sanctum#installation) - API authentication
- [Laravolt Indonesia](https://github.com/laravolt/indonesia) - Indonesian regions (provinces, cities, districts, villages)
- Translations - English (`lang/en`) and Indonesian (`lang/id`, `lang/id.json`); switch with `APP_LOCALE=id`. `tests/Unit/TranslationsTest.php` fails when the two drift apart
- [Flysystem S3](https://laravel.com/docs/13.x/filesystem#s3-driver-configuration) - S3-compatible file storage driver

#### Debugging & Monitoring

- [Laravel Telescope](https://laravel.com/docs/13.x/telescope) - view insights into requests, exceptions, queries, etc (dev dependency, registered only when `APP_ENV=local`; use Nightwatch in production)
- [Laravel Web Tinker](https://github.com/spatie/laravel-web-tinker) - access Laravel Tinker via a web endpoint
- [Log Viewer](https://github.com/opcodesio/log-viewer) - web UI for Laravel logs
- [Laravel Activity Log](https://spatie.be/docs/laravel-activitylog/v5/introduction) - user activity / action logging
- [Laravel Activity Log UI](https://github.com/muhammadsadeeq/laravel-activitylog-ui) - user friendly interface for Activity Log
- [Laravel Self Diagnosis](https://github.com/beyondcode/laravel-self-diagnosis) - environment checks
- [Laravel Horizon](https://laravel.com/docs/13.x/horizon) - redis queue jobs monitoring
- [Laravel Health](https://spatie.be/docs/laravel-health/v1/introduction) - monitors overall application health
- [Laravel Nightwatch](https://github.com/laravel/nightwatch) - complete application monitoring & observability platform. Failed queue jobs are reported through Nightwatch job-failure alerts
- [NewDebugBar](https://github.com/newdebugbar/newdebugbar) - in-browser debug bar (dev only)
- [Laravel Error Solutions](https://github.com/spatie/laravel-error-solutions) - suggested fixes on the error page (dev only)

#### Documentation

- [Laravel Truss](https://github.com/albertoarena/laravel-truss) - read-only database structure export, review, and migration diff tooling
- [Scramble](https://scramble.dedoc.co/) - Laravel OpenAPI documentation generator
- [Laravel Brain](https://github.com/laramint/laravel-brain) - Codebase visualizer (complexity hotspots, security surface, DB access patterns). Access at `/_laravel-brain` after running `php artisan brain:scan`
- Agent / domain docs: [`docs/agents/`](docs/agents/) (issue tracker, triage labels, domain layout) plus root [`AGENTS.md`](AGENTS.md)

#### Linting & Formatting

- [Laravel Pint](https://laravel.com/docs/pint) - formatter
- [Rector](https://github.com/rectorphp/rector) (with its bundled Laravel rules) - automated refactoring & upgrades
- [Larastan](https://github.com/larastan/larastan) - static analysis
- [Sloppy](https://github.com/heyosseus/sloppy) - flags AI-slop code patterns in changed PHP (runs in CI)

#### Security

- [Laravel Scalpel](https://github.com/hryagstn/laravel-scalpel) - filesystem intrusion evidence scanner. Runs in CI, and hourly in `production` and `staging`, where HIGH or CRITICAL findings or an incomplete scan email `DEV_EMAIL` once per server until they clear, then once more when they do. A world-readable `.env` (`0644`) counts as HIGH. Preview the email as `superadmin` at `/emails/scalpel-alert` (`?state=incomplete` or `?state=resolved` for the other variants)

#### Others

- [Pest](https://pestphp.com/) - automated testing, code coverage, type coverage, and test impact analysis
- [Laravel Octane](https://laravel.com/docs/octane) - serve application using high-powered servers ([FrankenPHP](https://frankenphp.dev/) via `OCTANE_SERVER`)
- [Laravel IDE Helper](https://github.com/barryvdh/laravel-ide-helper) - IDE autocompletion stubs (regenerated on `composer update`)

#### AI Agent Tooling

- [Laravel Boost](https://github.com/laravel/boost) - MCP server & skill management
- [skills](https://github.com/vercel-labs/skills) - installs the extra agent skills pinned in `skills-lock.json` (ui-sdk, Vue, TypeScript, …)

<br />

## Installation

### Prerequisites

1. PHP 8.6 with the `intl` extension (email validation uses it to detect lookalike characters)
2. PostgreSQL
3. Redis (required for cache tags, queues, and Horizon; `.env.example` sets `CACHE_STORE=redis`)
4. [Betterleaks](https://github.com/betterleaks/betterleaks) 2.x for the pre-commit secret scan (for example: `brew install betterleaks` on macOS)

### Starting a New Project from This Template

Run `starter:init` **before** `composer run setup`. Setup migrates and seeds the database named in `.env`, which until `starter:init` runs is the template's own (`reusables_laravel`).

1. Create a blank repository on GitHub
2. Clone the template and install the PHP dependencies:

   ```bash
   git clone https://github.com/umaraziz0/reusables-laravel.git acme-portal
   cd acme-portal
   composer install
   ```

3. Run `php artisan starter:init` and answer the prompts, or pass `--name=acme-portal --repository=owner/acme-portal --description="..."` (`--name` and `--description` are required with `--no-interaction`; `--repository` defaults to `umaraziz0/<name>`). It:
   - replaces the template's slug, database name and GitHub repository in `composer.json`, `.env*`, `herd.yml`, `phpunit.xml`, the CI workflows, `package.json`, `.changeset/config.json`, the README, `CONTRIBUTING.md` and the agent guidelines (the Composer package name is lowercased)
   - replaces the `composer.json` description
   - resets the version to `0.1.0` in `package.json`, empties `CHANGELOG.md`, deletes the template's pending changesets in `.changeset/`, and refreshes the `composer.lock` hash
   - runs the Security and TIA Baseline workflows on pushes to `dev` instead of `main`, since feature PRs target `dev` (Release stays on `main`)
   - refuses to run twice unless you pass `--force`
4. Create the two databases it prints (e.g. `acme_portal` and `acme_portal_testing`)
5. Run `composer run setup` (see [Express Setup](#express-setup))
6. Point `origin` at the new repository, keeping the template as a remote for pulling later updates, then review the diff, commit and push. `--no-verify` skips the pre-push hook, which blocks direct pushes to `main` and `staging`:

   ```bash
   git remote rename origin template
   git remote add origin git@github.com:owner/acme-portal.git
   git commit -am "chore: initialize project from starter kit"
   git push --no-verify -u origin main
   ```

7. Create `staging` and `dev` branches locally
8. Choose the release branch (`main` by default). If changing it to `dev`, update `.github/workflows/release.yml`, `baseBranch` in `.changeset/config.json` and the release instructions in this README, then checkout `dev` to make changes
9. Change Github default branch from `main` to `dev`
10. Push both the `dev` and `staging` branches: `git push --no-verify origin dev staging`
11. Enable dependabot on Github repository
12. Create the triage labels and the `no-changeset` label: `bash .github/scripts/setup-labels.sh` (needs an authenticated `gh`)

### Express Setup

For a project that is already initialized (or to work on the template itself), run:

```bash
composer run setup
```

This script automatically:

- Installs PHP dependencies via Composer
- Copies `.env.example` to `.env` (if missing)
- Generates application key
- Runs app and testing database migrations, and seeds roles and demo users
- Creates the `storage` symlink
- Installs Node dependencies via pnpm
- Installs the Lefthook Git hooks
- Builds the frontend (`pnpm run build`), which Inertia pages and the browser tests need
- Installs the Laravel Boost guidelines & skills and the extra agent skills from `skills-lock.json`

In `local` (and in tests), the seeder creates two demo users with the password `placeholder`: `superadmin@example.com` (the `superadmin` role, which can open `/components` and the admin tools) and `test@example.com` (no role). Other environments only get the roles. Re-seed any time with `php artisan db:seed`.

### Manual Setup

If you prefer manual installation:

1. **Install Dependencies**

   ```bash
   composer install
   pnpm install
   pnpm exec lefthook install
   ```

2. **Environment Setup**

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

3. **Database & Storage**

   ```bash
   php artisan migrate --seed
   php artisan migrate --env=testing
   php artisan storage:link
   ```

4. **Frontend Build**

   ```bash
   pnpm run build
   ```

5. **AI Agent Skills**

   ```bash
   php artisan boost:update -n
   pnpm exec skills experimental_install --frozen-lockfile -a claude-code cursor opencode codex
   ```

<br />

Before going live, work through [`docs/pre-production-checklist.md`](docs/pre-production-checklist.md).

## Development

Start the development server:

```bash
composer run dev
```

This runs `php artisan dev`, which starts concurrently (list them with `php artisan dev:list`):

- Octane server with file watching (`octane:start --watch`)
- Horizon queue workers
- Application logs (Pail)
- Vite development server

With `composer run dev`, the app is at http://localhost:8000. With Laravel Herd (default `APP_URL`), use https://reusables-laravel.test. Run `herd init` once to link and secure the site from `herd.yml` (or `herd secure` on an already linked site). HTTPS gives the `.test` site a secure context, which passkeys and Inertia history encryption need. Vite then serves over HTTPS with Herd's certificate too. Firefox trusts Herd's certificate authority only after you set it to use the OS certificate store.

Without Herd, set `APP_URL` in `.env` to the address you use, for example `APP_URL=http://localhost:8000` with `composer run dev`. Vite then runs on plain HTTP, and passkeys work on `localhost`. For HTTPS with your own certificate (Valet on Linux, mkcert), also set `VITE_DEV_SERVER_KEY` and `VITE_DEV_SERVER_CERT` to its key and certificate files, so Vite serves over HTTPS on the `APP_URL` host.

History encryption is on by default only when `APP_URL` uses HTTPS, so a plain-HTTP `APP_URL` turns it off. On `localhost` you can turn it on with `INERTIA_ENCRYPT_HISTORY=true`. On any other plain-HTTP address, leave it off: browsers can't encrypt there, and every visit fails.

To build the client and SSR bundles:

```bash
pnpm run build
```

<br />

## Component Library

Superadmins can browse the available reusable UI component previews at **`/components`**.

Visiting `/components` redirects to the Buttons preview. Use the sidebar on any preview page to switch between sections.

<br />

## Architecture & Data Transfer Pattern

API flow: **Form Request → Controller → Action → Model** (Observers for cache side effects, Resources for response shape).

Business logic, queries, and caching live in single-purpose Action classes under `app/Actions/` (`Verb+Noun`, one `handle()`).

| Layer         | Path                        | Role                                                                            |
| ------------- | --------------------------- | ------------------------------------------------------------------------------- |
| Models        | `app/Models/`               | Typed attrs, `CACHE_*` constants, `#[Fillable]` / `#[Hidden]` / `#[ObservedBy]` |
| Form Requests | `app/Http/Requests/`        | Validation                                                                      |
| Actions       | `app/Actions/`              | Business logic, data access, caching                                            |
| Observers     | `app/Observers/`            | Granular cache invalidation and other model-related events                      |
| API Resources | `app/Http/Resources/`       | API response shaping                                                            |
| Controllers   | `app/Http/Controllers/API/` | Thin orchestration + `ApiResponseHelpers`                                       |
| Routes        | `routes/api.php`            | REST + Sanctum + ability middleware                                             |
| Logging       | `app/Actions/Logging/`      | `WriteLog`, `LogException`, `LogActivity`, `RedactSensitiveData`, etc.          |

**Working examples:** `app/Http/Controllers/API/UserController.php`, `app/Models/User.php`, `app/Actions/User/`, `app/Observers/UserObserver.php`.

**Practices:** Form Requests for validation; put business logic / queries / caching in Actions (not controllers, repositories, or services); cache in data-access Actions with `select(CACHE_ATTRIBUTES)`; invalidate via observers (`CACHE_TAG_ITEM` / `CACHE_TAG_LIST`); transform with Resources; respond via `ApiResponseHelpers`; log via logging Actions (`WriteLog`, `LogException`, `LogActivity`, `RedactSensitiveData`) — not a `LogService`.

<br />

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for commit message conventions, pre-commit hooks, and branching strategy.

<br />

## CI/CD Workflow

This project uses GitHub Actions for continuous integration and deployment. The CI workflow runs automatically on every pull request to ensure code quality and test coverage.

### Workflow Overview

The CI workflow (`.github/workflows/ci.yml`) consists of three jobs:

#### Secrets Job

- **Betterleaks**: Scans incoming pull-request commits for leaked secrets (staged-diff scan, redacted output)

#### Lint Job

The lint job validates code quality and formatting:

**Backend Checks:**

- **Laravel Pint**: Validates PHP code formatting
- **Rector**: Checks for code improvements and modernization opportunities
- **PHPStan**: Performs static analysis to catch potential bugs
- **Sloppy**: Reviews changed PHP for AI-slop patterns (`php artisan sloppy:ci`)
- **Scalpel**: Scans for intrusion evidence (structural, obfuscated, `.htaccess`, `.user.ini`, env files) and fails on HIGH findings

**Frontend Checks:**

- **Vite+**: Runs unified frontend formatting, lint (Cloudflare Oxlint preset, landmines), and security checks (`pnpm run check`)
- **Wayfinder**: Regenerates frontend routes and actions (`php artisan wayfinder:generate --with-form`)
- **tsrs + Vize**: Type-checks the frontend, including `.vue` files (`pnpm run types:check`)

#### Tests Job

The tests job runs the full test suite:

- **Truss**: Migrates a fresh PostgreSQL database and checks the schema (`truss:doctor --fail-on=warning`)
- **Type Coverage**: Ensures 100% type coverage across the codebase
- **Code Coverage**: Runs all Pest tests & maintains minimum 80% code coverage requirement

### TIA Baseline

`.github/workflows/tia-baseline.yml` runs on every push to `main` (or manually). It runs the suite with Pest test impact analysis (`pest --parallel --tia --fresh`) and uploads the baseline as an artifact.

### Running Locally

You can run the same checks locally before pushing:

```bash
composer test
```

<br />

## Security & CORS

### Login & CAPTCHA (Turnstile)

Cloudflare Turnstile is **scaffolded** but not wired into Fortify login yet:

- Env: `VITE_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` (see `.env.example` / `config/services.php`)
- FE: [vue-turnstile](https://github.com/ruigomeseu/vue-turnstile) installed; CSP allow-lists Turnstile
- BE: [`ValidateCaptcha`](app/Actions/Auth/ValidateCaptcha.php) + [`ValidCaptcha`](app/Rules/ValidCaptcha.php)

### Security Headers

See `app/Http/Middleware/SecurityHeaders.php` (CSP, frame options, HSTS in production, Permissions-Policy).

- Dev CSP allows the Vite dev server origin read from `public/hot` (`https://reusables-laravel.test:5173` on a secured Herd site, `http://localhost:5173` otherwise), its HMR WebSocket, and `unsafe-eval`.
- Prod uses nonce-based **scripts** (no script `unsafe-inline` / `unsafe-eval`); `style-src` keeps `unsafe-inline` in both envs for Vue `:style` bindings.
- External allow-list: Turnstile, Google/Bunny fonts.

CSP is skipped (other headers still apply) for `api/*` and every admin tool in [`App\Enums\AdminTool`](app/Enums/AdminTool.php): API docs, email previews, health, Horizon, Telescope, Activity Log UI, Log Viewer, Web Tinker, and Laravel Brain. Tool paths come from each package's config where one exists. Add a case to the enum to register a new admin tool; the enum also defines its access gate (local env or `superadmin`).

Blade inline scripts: `<script nonce="{{ $cspNonce }}">`.

### CORS

Configured in `config/cors.php`. Paths default to `api/*` and `sanctum/csrf-cookie`. Origins from `APP_URL` plus `CORS_ALLOWED_ORIGINS`:

```env
CORS_ALLOWED_ORIGINS=https://app.example.com,https://admin.example.com
CORS_MAX_AGE=86400
CORS_SUPPORTS_CREDENTIALS=false
```

<br />

## Version Release & Changelog

[Changesets](https://changesets.dev) runs via [`.github/workflows/release.yml`](.github/workflows/release.yml). Each PR adds a changeset that describes its change for the release notes, and picks the bump: `minor` for a feature, `patch` for a fix. While the version is 0.x, a breaking change is also `minor`. See [Changesets in CONTRIBUTING.md](CONTRIBUTING.md#changesets).

1. Merge PRs with changesets to the release branch (`main` by default).
2. The workflow opens a **version packages** PR that bumps `package.json` and adds the changesets to `CHANGELOG.md`. `composer.json` has no `version` field on purpose: Composer hashes it into `composer.lock`, so bumping it would leave the lock outdated after every release.
3. Merge that PR to tag the release `v<version>` and publish the GitHub release.

No manual tagging needed.

<br />

## License

Released under the [MIT License](LICENSE).
