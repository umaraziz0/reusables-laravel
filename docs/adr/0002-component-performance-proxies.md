- Updated At: 2026-12-07 15:04:30
- Reviewed By: anthropic/claude-opus-5-5-low

# Component performance: deterministic proxies, not timings

Component tests run in happy-dom, which has no layout, paint or style recalculation, and most components are thin ui-sdk wrappers that render in well under a millisecond. A "renders in under X ms" threshold there measures CI runner noise, so it either fails at random or is set too loose to catch anything. Performance checks therefore count work instead of timing it, and gate CI on the counts:

- **Component perf tests** (`*.perf.test.ts`, run by `vp test`) assert proxies with `resources/js/vitest.perf.ts`: elements rendered with large data (lists don't render every row) and re-render counts (unrelated state changes don't re-render the component or its items). They cover behavior this app's code owns. ui-sdk defaults, such as popups rendering nothing until opened or toasts capped at three, are left to ui-sdk.
- **Registry** (`resources/js/components/perf.manifest.ts`): `perf.manifest.test.ts` finds every component whose template loops over data (a `v-for` over anything but `$slots` or a fixed number) and fails on any that is neither `perf-tested` nor exempt with a reason. A new list component therefore makes the choice in its pull request, while wrappers and static components need no entry. The heuristic misses a heavy component that renders no list, for example a costly computed or watcher; review catches those.
- **Bundle budgets** (`.github/bundle-budgets.json`, checked by `pnpm run bundle:check` after the CI build): gzip size of the initial load, of what each page adds, and of the whole build. These cover every component, including ones nobody registered as heavy.
- **Page vitals** in a real browser: `tests/Browser/Performance/DashboardPerformanceTest.php` is the example to copy for a user-facing page. It checks layout shift and long animation frames, not load time.

## Consequences

- happy-dom can't show what a virtualized list draws, only that it doesn't render everything. The drawn window is checked in a real browser (`tests/Browser/Components/SearchSelectFieldTest.php`).
- A bundle that grows on purpose needs `pnpm run bundle:check --update` and the regenerated `.github/bundle-budgets.json` in the same pull request. Budgets are current size plus 10%, and at least 2 kB.
- Budgets depend on the build: `APP_ENV` other than `production` bundles the component preview pages, as CI does.
- Absolute timings, `vitest bench` baselines and LCP are left out. Add a benchmark only for a component that is shown to be slow, and compare it against a baseline rather than a fixed number.
