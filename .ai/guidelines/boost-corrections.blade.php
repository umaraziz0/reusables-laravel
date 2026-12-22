{{-- Hand-written. Corrects single lines in generated Boost guidelines and skills without overriding whole files, so upstream updates keep arriving. Delete a bullet once upstream fixes it. Kept verbatim so Pint's laravel_blade rule (pre-commit) doesn't reflow the Markdown. --}}
@verbatim
# Corrections to generated guidance

Boost regenerates its guidelines and skills. Each item here replaces the matching text in the guideline or skill it names.

- Inertia guideline: use only the Inertia features the task needs. Pages set layout props with `setLayoutProps()` from `@inertiajs/vue3`; it has no `useLayoutProps` export. The Vite config file is `vite.config.ts`.
- `inertia-vue-development`: Vue components can have more than one root element.
- `fortify-development`: list Fortify's endpoints with `php artisan route:list --only-vendor --action=Fortify`. Boost has no `list-routes` tool.
- `pest-plugin-agent`: the browser packages are already dev dependencies. If Playwright or its browsers are missing, run `vp install` and `pnpm exec playwright install`, not `npm install playwright@latest`. Browser tests start their own server, so do not run `php artisan serve`.
@endverbatim
