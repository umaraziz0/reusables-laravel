<!-- Laravel Boost owns generated guidance below. Keep project guidance in `.ai/guidelines/` or `.ai/rules/`; regenerate with `php artisan boost:update`. -->
<laravel-boost-guidelines>
=== .ai/agent-skills rules ===

## Agent skills

### Issue tracker

Issues live in GitHub Issues for `umaraziz0/reusables-laravel`, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels, each named after its role: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

=== .ai/boost-corrections rules ===

# Corrections to generated guidance

Boost regenerates its guidelines and skills. Each item here replaces the matching text in the guideline or skill it names.

- Inertia guideline: use only the Inertia features the task needs. Pages set layout props with `setLayoutProps()` from `@inertiajs/vue3`; it has no `useLayoutProps` export. The Vite config file is `vite.config.ts`.
- `inertia-vue-development`: Vue components can have more than one root element.
- `fortify-development`: list Fortify's endpoints with `php artisan route:list --only-vendor --action=Fortify`. Boost has no `list-routes` tool.
- `pest-plugin-agent`: the browser packages are already dev dependencies. If Playwright or its browsers are missing, run `vp install` and `pnpm exec playwright install`, not `npm install playwright@latest`. Browser tests start their own server, so do not run `php artisan serve`.

=== .ai/changesets rules ===

# Changesets

Release notes come from Changesets, not from commit messages. Every PR needs a changeset; the `Changeset` workflow fails without one unless the PR has the `no-changeset` label.

- User-facing change: `pnpm exec changeset --minor reusables-laravel -m "<summary>"` for a feature, `--patch` for a fix. While the version is 0.x, use `--minor` for a breaking change too, never `--major`.
- No user-facing change (docs, CI, tests, internal refactors): `pnpm exec changeset --empty`.
- One changeset per PR, not per commit. Write the summary for someone reading the release notes: what they can now do or what stopped breaking, not how the code changed. Edit the generated `.changeset/*.md` file to add detail.

See `CONTRIBUTING.md#changesets`.

=== .ai/php-formatting rules ===

# PHP formatting

Format PHP with `vendor/bin/pint --dirty --format agent`, which touches only changed files. This replaces the whole-repo `vendor/bin/pint --format agent` command in the Pint guideline.

=== .ai/sloppy rules ===

# Sloppy

Before finishing a change to PHP files, run `vendor/bin/sloppy diff main --fail-on=high` and fix the findings your change introduced; inherited ones are out of scope. In Claude Code, Sloppy's own hooks (`sloppy agents install`) check each edit and the finish for you.

Fix a failing test by fixing the code, or by correcting what the test asserts and saying why. The diff check reports weakened tests (skipped, deleted, or emptied assertions) as SL503.

Rule descriptions: `docs/agents/sloppy-rules.md`.

In a project whose branches start from `dev`, compare against `dev` instead of `main`.

=== .ai/ui-sdk rules ===

# ui-sdk

Before working with ui-sdk, follow the `ui-sdk` skill and read `node_modules/@ui-sdk/vue/docs/llms.txt`. To build a new component, also search `node_modules/@ui-sdk/vue/docs/core.md` by heading and read `rendering.md` next to it.

=== .ai/verification rules ===

# Verification

For a one-off behavioral check (a route, a job, a rendered page), use `pest-plugin-agent`. To verify a feature or spec end to end in a real browser, use `verify-app`.

=== .ai/vite-plus rules ===

# Vite+

The frontend toolchain is Vite+, a global CLI called `vp` that wraps Vite, Rolldown, Vitest, Oxlint and Oxfmt. Run `vp help` for its commands and `vp <command> --help` for one command. Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in commands vs scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot override built-ins, so `vp check` and `vp run check` differ here: the `check` script also runs Vize's Vue linter through `vize-vp-task lint`. Check `package.json` and `vite.config.ts` first, and use `vp run <name>` when a script or task with that name exists.

To rebuild frontend assets, run `vp run build`; for the dev server, ask the user to run `vp dev` or `composer run dev`. This replaces the `pnpm run` commands in the Frontend Bundling guideline.

## Running scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes. `vp node <file>` runs plain Node.js.

## Formatting

- Format JS, TS, Vue and CSS with `vp fmt` (Oxfmt, configured in `vite.config.ts` under `fmt`). Do not run Prettier on these files.
- Prettier is only used by Pint's `laravel_blade` rule to format Blade templates. Format those with `vendor/bin/pint`, not by calling Prettier directly.

## Tool versions

Run `vp toolchain` to show versions in the active Vite+ release, and `vp toolchain <tool>` for one tool (add `--global` to ignore the local `vite-plus` package). Run `vp why <package>` to show the dependency graph.

## Review checklist

- Run `vp install` after pulling remote changes. It uses the pnpm version pinned in `package.json`.
- Run `vp run check` (format, Oxlint with type check, Vize Vue template lint), `vp run types:check` (`tsrs` with the Vize content mapper for `.vue` files) and `vp test`.
- If setup, runtime or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

=== .ai/wayfinder-generate rules ===

# Wayfinder generation

The Wayfinder Vite plugin regenerates `resources/js/actions` and `resources/js/routes` with form variants (`formVariants: true` in `vite.config.ts`) on `vp run build`, `vp dev` and `vp test`. Prefer those over running the generator by hand.

If you run it by hand, pass `--with-form`: `php artisan wayfinder:generate --with-form`. Without it, the `.form()` helpers that `<Form>` pages use disappear and `vp run types:check` fails.

=== foundation rules ===

# Laravel Boost Guidelines

## Foundational Context

This application is a Laravel application running on PHP 8.6. Always use the APIs that match the installed major version of each package — do not assume a version.

Before relying on a package's API, confirm its installed version:
- PHP packages: run `composer show --direct` to list direct dependencies with versions, or `composer show <vendor/package>` for a single package.
- JS packages: check `package.json` for the installed versions.

## Skills Activation

This project has domain-specific skills available in `**/skills/**`. You MUST activate the relevant skill whenever you work in that domain — don't wait until you're stuck.

## Conventions

- You must follow all existing code conventions used in this application. When creating or editing a file, check sibling files for the correct structure, approach, and naming.
- Use descriptive names for variables and methods. For example, `isRegisteredForDiscounts`, not `discount()`.
- Check for existing components to reuse before writing a new one.

## Verification Scripts

- Do not create verification scripts or tinker when tests cover that functionality and prove they work. Unit and feature tests are more important.

## Application Structure & Architecture

- Stick to existing directory structure; don't create new base folders without approval.
- Do not change the application's dependencies without approval.

## Frontend Bundling

- If a frontend change doesn't show in the UI or you get a "Unable to locate file in Vite manifest" error, run `pnpm run build` or ask the user to run `pnpm run dev` or `composer run dev`.

## Documentation Files

- You must only create documentation files if explicitly requested by the user.

=== boost rules ===

# Laravel Boost

## Tools

- Laravel Boost is an MCP server with tools designed specifically for this application. Prefer Boost tools over manual alternatives like shell commands or file reads.
- Use `database-query` to run read-only queries against the database instead of writing raw SQL in tinker.
- Use `database-schema` to inspect table structure before writing migrations or models.
- Use `get-absolute-url` to resolve the correct scheme, domain, and port for project URLs. Always use this before sharing a URL with the user.
- Use `browser-logs` to read browser logs, errors, and exceptions. Only recent logs are useful, ignore old entries.

## Searching Documentation (IMPORTANT)

- Use `search-docs` before changes that depend on Laravel ecosystem APIs, behavior, configuration, or version-specific syntax. Skip it for copy-only edits and other changes where package documentation is irrelevant. Reuse sufficient results already in context instead of searching again.
- Pass a `packages` array to scope results when you know which packages are relevant.
- Use multiple broad, topic-based queries: `['rate limiting', 'routing rate limiting', 'routing']`. Expect the most relevant results first.
- Do not add package names to queries because package info is already shared. Use `test resource table`, not `filament 4 test resource table`.

### Search Syntax

1. Use words for auto-stemmed AND logic: `rate limit` matches both "rate" AND "limit".
2. Use `"quoted phrases"` for exact position matching: `"infinite scroll"` requires adjacent words in order.
3. Combine words and phrases for mixed queries: `middleware "rate limit"`.
4. Use multiple queries for OR logic: `queries=["authentication", "middleware"]`.

## Project Rules

- This project contains committed, area-grouped rules in `.ai/rules` when that directory exists, including path-scoped framework guidelines under `.ai/rules/boost`. Before you enter plan mode or create/edit any file, you MUST first: open @.ai/rules/index.md (it maps file globs to rule files), read every rule file whose globs cover the path(s) in scope, and run `grep -rin 'keyword' .ai/rules` to catch what a path match alone misses. Do not write code until you have read and are following every matching rule. If `.ai/rules` does not exist, continue without it.

## Artisan

- Run Artisan commands directly via the command line (e.g., `php artisan route:list`). Use `php artisan list` to discover available commands and `php artisan [command] --help` to check parameters.
- Inspect routes with `php artisan route:list`. Filter with: `--method=GET`, `--name=users`, `--path=api`, `--except-vendor`, `--only-vendor`.
- Read configuration values using dot notation: `php artisan config:show app.name`, `php artisan config:show database.default`. Or read config files directly from the `config/` directory.

## Tinker

- Execute PHP in app context for debugging and testing code. Do not create models without user approval, prefer tests with factories instead. Prefer existing Artisan commands over custom tinker code.
- Always use single quotes to prevent shell expansion: `php artisan tinker --execute 'Your::code();'`
  - Double quotes for PHP strings inside: `php artisan tinker --execute 'User::where("active", true)->count();'`

=== php rules ===

# PHP

- Always use curly braces for control structures, even for single-line bodies.
- Use PHP 8 constructor property promotion: `public function __construct(public GitHub $github) { }`. Do not leave empty zero-parameter `__construct()` methods unless the constructor is private.
- Use explicit return type declarations and type hints for all method parameters: `function isAccessible(User $user, ?string $path = null): bool`
- Follow existing application Enum naming conventions.
- Prefer PHPDoc blocks over inline comments. Only add inline comments for exceptionally complex logic.
- Use array shape type definitions in PHPDoc blocks.

=== herd rules ===

# Laravel Herd

- The application is served by Laravel Herd at `https?://[kebab-case-project-dir].test`. Use the `get-absolute-url` tool to generate valid URLs. Never run commands to serve the site. It is always available.
- Use the `herd` CLI to manage services, PHP versions, and sites (e.g. `herd sites`, `herd services:start <service>`, `herd php:list`). Run `herd list` to discover all available commands.

=== tests rules ===

# Test Enforcement

- Add or update tests for behavior and logic changes when a test provides meaningful regression coverage.
- Pure copy, styling, and layout-only changes do not require new or updated tests.
- When test coverage applies, run the affected tests and ensure they pass.
- Test the changed behavior and its important failure modes, but do not add tests beyond them.
- Read the `testing-best-practices` skill before writing tests.

=== inertia-laravel/core rules ===

# Inertia

- Inertia creates fully client-side rendered SPAs without modern SPA complexity, leveraging existing server-side patterns.
- Components live in `resources/js/pages` (unless specified in `vite.config.js`). Use `Inertia::render()` for server-side routing instead of Blade views.
- ALWAYS use `search-docs` tool for version-specific Inertia documentation and updated code examples.
- IMPORTANT: Activate `inertia-vue-development` when working with Inertia Vue client-side patterns.

# Inertia v3

- Use all Inertia features from v1, v2, and v3. Check the documentation before making changes to ensure the correct approach.
- New v3 features: standalone HTTP requests (`useHttp` hook), optimistic updates with automatic rollback, layout props (`useLayoutProps` hook), instant visits, simplified SSR via `@inertiajs/vite` plugin, custom exception handling for error pages.
- Carried over from v2: deferred props, infinite scroll, merging props, polling, prefetching, once props, flash data.
- When using deferred props, add an empty state with a pulsing or animated skeleton.
- Axios has been removed. Use the built-in XHR client with interceptors, or install Axios separately if needed.
- `Inertia::lazy()` / `LazyProp` has been removed. Use `Inertia::optional()` instead.
- Prop types (`Inertia::optional()`, `Inertia::defer()`, `Inertia::merge()`) work inside nested arrays with dot-notation paths.
- SSR works automatically in Vite dev mode with `@inertiajs/vite` - no separate Node.js server needed during development.
- Event renames: `invalid` is now `httpException`, `exception` is now `networkError`.
- `router.cancel()` replaced by `router.cancelAll()`.
- The `future` configuration namespace has been removed - all v2 future options are now always enabled.

=== laravel/core rules ===

# Do Things the Laravel Way

- Use `php artisan make:` commands to create new files (i.e. migrations, controllers, models, etc.). You can list available Artisan commands using `php artisan list` and check their parameters with `php artisan [command] --help`.
- If you're creating a generic PHP class, use `php artisan make:class`.
- Pass `--no-interaction` to all Artisan commands to ensure they work without user input. You should also pass the correct `--options` to ensure correct behavior.

## URL Generation

- When generating links to other pages, prefer named routes and the `route()` function.

=== laravel/v13 rules ===

# Laravel 13

- Use `search-docs` for version-specific Laravel documentation and code examples before changes that depend on Laravel APIs or behavior.
- This project uses the streamlined Laravel 11+ structure: register middleware, exceptions, and routing in `bootstrap/app.php` and service providers in `bootstrap/providers.php`. There is no `app/Http/Kernel.php` or `app/Console/Kernel.php`, and commands in `app/Console/Commands/` auto-register.

=== laravel-octane/core rules ===

# Laravel Octane

This application uses Laravel Octane, a long-running PHP server. The application bootstraps once and handles many requests within the same process.

- Never store request-specific state in singletons or static properties, because it can leak across requests.
- Use `config('octane.server')` to detect the active driver (`swoole`, `roadrunner`, or `frankenphp`).
- Prefer scoped bindings (`$this->app->scoped()`) over singletons for per-request services.

When working on Octane-specific features (concurrency, shared tables, memory, driver configuration, testing), invoke `octane-development` for detailed rules.

=== wayfinder/core rules ===

# Laravel Wayfinder

Use Wayfinder to generate TypeScript functions for Laravel routes. Import from `@/actions/` (controllers) or `@/routes/` (named routes).

=== pint/core rules ===

# Laravel Pint Code Formatter

- If you have modified any PHP files, you must run `vendor/bin/pint --dirty --format agent` before finalizing changes to ensure your code matches the project's expected style.
- Do not run `vendor/bin/pint --test --format agent`, simply run `vendor/bin/pint --format agent` to fix any formatting issues.

=== dedoc/scramble/core rules ===

## Scramble

This project uses `dedoc/scramble` to generate OpenAPI documentation from application code. Prefer inference over redundant annotations.

Follow the `scramble-development` skill when changing API endpoints or the resources, FormRequests, shared types, and authentication they use, or when configuring or troubleshooting Scramble documentation.

=== spatie/laravel-activitylog/core rules ===

## Activitylog

- `spatie/laravel-activitylog` logs model events and manual activities to a database table, with subjects, causers, tracked attribute changes, and custom properties.
- Always activate the `activitylog-development` skill when working with activity logging or any code that uses the `LogsActivity`, `CausesActivity`, or `HasActivity` traits, `LogOptions`, the `Activity` model, or the `activity()` helper.
- If the skill is unavailable, read `vendor/spatie/laravel-activitylog/resources/boost/skills/activitylog-development/SKILL.md` before making changes.

=== albertoarena/laravel-truss/truss rules ===

# Laravel Truss

Truss reads this application's live database structure: tables, columns, types,
indexes, and foreign keys. It is read only and never queries a row.

Structure only, never data.

Ground a schema task in the real structure instead of reading migration files:

    php artisan truss:export --format=llm --compact

On a large schema, take one table and its foreign-key neighbourhood instead of
the whole thing:

    php artisan truss:export --format=llm --focus=users --depth=1

Before writing a migration, check the structure for problems (missing primary
keys, unindexed foreign keys, risky column types):

    php artisan truss:doctor

After running one, confirm what it actually changed:

    php artisan truss:diff

Tables and columns may carry business meaning, declared in config or read from
database comments. That meaning is included in exports by default.

Narrow any export with `--connection=`, `--tables=`, `--exclude=`.

If you can run tinker but not shell commands:
`Truss::snapshot()->focus('users')->compact()->toLlm()`.

Truss never returns row data. Do not reach for it to inspect records.

</laravel-boost-guidelines>
