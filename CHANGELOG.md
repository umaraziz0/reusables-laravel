# Changelog

## 0.22.0

### Minor Changes

- [#332](https://github.com/umaraziz0/reusables-laravel/pull/332) [`42732a3`](https://github.com/umaraziz0/reusables-laravel/commit/42732a30989a3aeb25ae7c6c22cd2d77bcb7face) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Tests now fail when code sleeps through Laravel's `Sleep` helper without `Sleep::fake()`, instead of silently skipping the wait. Add `Sleep::fake()` to tests that expect a sleep, including failed logins and password resets, which Laravel pads to a fixed duration.

- [#329](https://github.com/umaraziz0/reusables-laravel/pull/329) [`f108e54`](https://github.com/umaraziz0/reusables-laravel/commit/f108e54eb9432cae88c7a57439c2bbbe5bcae19d) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Remove Laravel IDE Helper. `composer update` no longer rewrites your models. PHPStan reads their types from the migrations and `casts()`, so add a handwritten `@property` only where it can't, such as for models from packages.

### Patch Changes

- [#351](https://github.com/umaraziz0/reusables-laravel/pull/351) [`cf77cf0`](https://github.com/umaraziz0/reusables-laravel/commit/cf77cf028e7ebd41a244f4d3b683c02ee1ae49bf) Thanks [@umaraziz0](https://github.com/umaraziz0)! - `composer setup` now writes the Laravel Boost MCP config for Claude Code, Cursor, OpenCode and Codex, so agents in a fresh clone start with the Boost tools. In an existing clone without it, run `php artisan boost:install --mcp -n`.
  
  The template now includes the pre-production checklist that the README links to, at `docs/pre-production-checklist.md`. Keep completed copies out of public repositories.

- [#354](https://github.com/umaraziz0/reusables-laravel/pull/354) [`49bbd5f`](https://github.com/umaraziz0/reusables-laravel/commit/49bbd5f0ef8fe569640bc12bc6fe14f6a842b6ad) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Uptime checks on `/up` get an answer again. The security page no longer shows recovery codes from before 2FA was turned off, or offers to continue a 2FA setup that has ended.

- [#331](https://github.com/umaraziz0/reusables-laravel/pull/331) [`0f7765d`](https://github.com/umaraziz0/reusables-laravel/commit/0f7765dcc721c032de51a3e02787cb96da34e70c) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Update Vize to 1.0.0-alpha.2, the first alpha of Vize v1. No config changes are needed.

## 0.21.0

### Minor Changes

- [#325](https://github.com/umaraziz0/reusables-laravel/pull/325) [`bfcd4cc`](https://github.com/umaraziz0/reusables-laravel/commit/bfcd4ccf36a8682907745a2ac912dcbef32ac604) Thanks [@umaraziz0](https://github.com/umaraziz0)! - The `do` (DigitalOcean Spaces) disk now stores new files as private and throws an exception when an operation fails. If you relied on public files, link to them with `temporaryUrl()` or set the visibility to `public` on upload. If you checked for a `false` return value, catch the exception instead.

### Patch Changes

- [#328](https://github.com/umaraziz0/reusables-laravel/pull/328) [`dfdf9c7`](https://github.com/umaraziz0/reusables-laravel/commit/dfdf9c7e039aa98fb325505b5b6a05bff3bc8b60) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Registration and profile updates check names, and names such as "Muh. Rizky" and "Budi, S.Kom" are accepted.
  
  - A name can have letters of any alphabet, spaces, periods, commas, hyphens and apostrophes. It starts with a letter or an apostrophe, so a spreadsheet never reads it as a formula.
  - `ValidName` is gone. `nameRules()` has the full rule, so remove `new ValidName` where you added it.
  - The API docs no longer show a pattern for fields with a `regex` rule.
  - Horizon runs one export at a time in production by default. Set `HORIZON_EXPORTS_MAX_PROCESSES` to run more.

- [#322](https://github.com/umaraziz0/reusables-laravel/pull/322) [`8dc135c`](https://github.com/umaraziz0/reusables-laravel/commit/8dc135cc5d749869326ebb6a4a854bccf0c30a77) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Update ui-sdk to 0.1.0-beta.26, Inertia to 3.12, and Vue to 3.5.48, plus toolchain updates (vite-plus 1.11.1, vize 0.919, tsrs 7.1.0 stable, pnpm 12.30.1).

## 0.20.0

### Minor Changes

- [#295](https://github.com/umaraziz0/reusables-laravel/pull/295) [`defd03b`](https://github.com/umaraziz0/reusables-laravel/commit/defd03bbfe1a9ab2aafa37d5c0031fbaf7149014) Thanks [@umaraziz0](https://github.com/umaraziz0)! - `starter:init` now sets the Security and TIA Baseline workflows to run on `dev`, and a pre-push hook blocks direct pushes to `main` and `staging`.

- [#312](https://github.com/umaraziz0/reusables-laravel/pull/312) [`3054ba5`](https://github.com/umaraziz0/reusables-laravel/commit/3054ba536039ad368ff37b4a1bb11fccdba9cb4d) Thanks [@umaraziz0](https://github.com/umaraziz0)! - `CaptchaField` now shows its own message when the Turnstile challenge fails in the browser, so pages only need to pass `:error="errors.captcha"`. The `error` event still fires. If your page already passes a message back from that event, you can remove that code. The widget is also centred horizontally.

- [#293](https://github.com/umaraziz0/reusables-laravel/pull/293) [`b4d9e0d`](https://github.com/umaraziz0/reusables-laravel/commit/b4d9e0d865a18b172a6d2da27e73c5a4514b5460) Thanks [@umaraziz0](https://github.com/umaraziz0)! - New visitors now see the light theme by default instead of following their system setting. Choosing System or Dark in the appearance settings still works, and saved choices are kept.

- [#311](https://github.com/umaraziz0/reusables-laravel/pull/311) [`856290c`](https://github.com/umaraziz0/reusables-laravel/commit/856290c59e26e5e60e96dd09cf09ab0893477577) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Sign-up, profile updates and user creation through the API now reject email addresses that are probably typos (`user@gmail`) or that mix lookalike letters from different scripts (`pаypal@example.com` with a Cyrillic "а"). Internationalized domains such as `user@münchen.de` still work.
  
  Before upgrading:
  
  - Install the `intl` PHP extension on every server. It is now required, and `composer install` fails without it.
  - Existing users whose stored address is now rejected, such as `admin@localhost`, can't save their profile until they change it. They can still sign in.
  - Addresses that mix Latin with Cyrillic, Greek or Arabic, such as `иван@example.com`, are rejected too, even when they are real. If your users have addresses like these, remove `spoof` from `emailRules()` in `app/Concerns/ProfileValidationRules.php`.

### Patch Changes

- [#310](https://github.com/umaraziz0/reusables-laravel/pull/310) [`57a4023`](https://github.com/umaraziz0/reusables-laravel/commit/57a4023aab23d30f1e86e4b5f95d10279cb9201e) Thanks [@umaraziz0](https://github.com/umaraziz0)! - In production, lazy loading a relation or filling a field that isn't fillable no longer fails the request: it is logged as a warning instead. Reading a column the query didn't select still fails everywhere, and tests and local development still throw on all three.

- [#315](https://github.com/umaraziz0/reusables-laravel/pull/315) [`b7dc879`](https://github.com/umaraziz0/reusables-laravel/commit/b7dc879f5fc288a67df4e8d9134011f350d4b870) Thanks [@umaraziz0](https://github.com/umaraziz0)! - `composer lint` no longer rewrites `Model::query()->with(...)` to `Model::with(...)` or `Model::query()->get()` to `Model::all()`. Rector 2.9.6 added that rewrite to its Laravel code quality set, and it is now skipped, so explicit `query()` calls stay as written.

- [#303](https://github.com/umaraziz0/reusables-laravel/pull/303) [`9bbbc26`](https://github.com/umaraziz0/reusables-laravel/commit/9bbbc26a28ccc6ff6922032022f48426cf5aeef7) Thanks [@umaraziz0](https://github.com/umaraziz0)! - The demo accounts and the user factory now use the password `placeholder` instead of `password`, so a new test that logs in with the factory password no longer trips the pre-commit secret scan. Run `php artisan migrate:fresh --seed` to give your local demo accounts the new password.

- [#314](https://github.com/umaraziz0/reusables-laravel/pull/314) [`8447652`](https://github.com/umaraziz0/reusables-laravel/commit/844765236854b666b346d84671fa5c1a135c31e6) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Composer dependencies are updated, including the Symfony and Guzzle releases that fix 37 published security advisories.
  
  `composer update` no longer leaves your models modified: it now runs Rector and Pint on `app/Models` after IDE Helper rewrites the docblocks. An attribute with a cast and only a mutator is now documented with the type of the cast, for example `CarbonImmutable|null` instead of `DateTimeInterface|string|null|null`.
  
  Rector's Laravel rules now come from `rector/rector`, so `driftingly/rector-laravel` is no longer a dependency. If your project requires it, run `composer remove --dev driftingly/rector-laravel` before you update Rector to 2.9.5 or later.

- [#320](https://github.com/umaraziz0/reusables-laravel/pull/320) [`5fcf226`](https://github.com/umaraziz0/reusables-laravel/commit/5fcf2264b2b9ef6bcce656549e673d3c25b12a1e) Thanks [@umaraziz0](https://github.com/umaraziz0)! - The welcome page no longer downloads the unused Inter stylesheet from rsms.me, only the regular weight of Instrument Sans is preloaded, and fonts now load under `vp dev` instead of being blocked by the Content Security Policy.

## 0.19.0

### Minor Changes

- [#281](https://github.com/umaraziz0/reusables-laravel/pull/281) [`b616a51`](https://github.com/umaraziz0/reusables-laravel/commit/b616a51d1bddb0d6f6dc3f52947213e8349020b9) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Add a Popover component for small tasks that open beside their trigger, such as a filter panel, an inline edit or extra details. It works from the keyboard: Enter or Space opens it, Escape closes it and returns focus to the trigger, and a trigger can take a shortcut like `mod+i`. A new Popover page in the components sidebar shows placement, the arrow, where focus starts and returns, the modal modes, opening on hover, controlled state, keeping it open while there is unsaved work, and one popover shared by many triggers.

- [#280](https://github.com/umaraziz0/reusables-laravel/pull/280) [`d725272`](https://github.com/umaraziz0/reusables-laravel/commit/d7252722db0b2b5ee16bc3069c52b05fb41b8e97) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Add a themed `PieChart` component that shows shares of a whole.
  
  - Draw a donut (the default) or a full pie with `variant`.
  - Slices take the app's chart colours in row order; `colors` overrides them.
  - The tooltip shows each slice's value and its share, for example "$6,300.00 (14.7%)".
  - Rows with a missing, zero or negative value get no slice, and a chart with none left shows "No data".

- [#287](https://github.com/umaraziz0/reusables-laravel/pull/287) [`cb7f226`](https://github.com/umaraziz0/reusables-laravel/commit/cb7f2268c2dd3bbac6b42412d1b09c6c3f9a08e5) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Add an Image component that loads images lazily and reserves their space, so the page doesn't jump as they arrive.
  
  - Set `priority` for an image that is visible when the page opens, so it loads right away.
  - Pass `sources` to use different files from a Tailwind breakpoint up, each with its own dimensions. Phones can get a tall crop and desktops a wide one, and the browser downloads only the one it shows.
  - Files are served as they are, without resizing.
  - Images from the DigitalOcean Spaces CDN are no longer blocked by the Content Security Policy when `DO_CDN_ENDPOINT` is set.
  - A new Image page in the components sidebar shows each option.

- [#279](https://github.com/umaraziz0/reusables-laravel/pull/279) [`5a96954`](https://github.com/umaraziz0/reusables-laravel/commit/5a969546a2b42df2ae0fb87d72ec851094ca3cf4) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Add a themed `LineChart` component.
  
  - Draw smooth, linear or step lines, with optional `dots` on every point.
  - A missing value leaves a gap in the line, and a point with no neighbours still shows its marker.
  - Chart point markers now have a ring in the page background instead of a white fill, so they no longer show as white discs in dark mode. This applies to `AreaChart` too.

- [#282](https://github.com/umaraziz0/reusables-laravel/pull/282) [`f60f49d`](https://github.com/umaraziz0/reusables-laravel/commit/f60f49dc84e72bec5792902fb7809f8c23d685ff) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Add a SegmentedControl component for picking one of a few options from a row of buttons, with keyboard support and a sliding indicator, plus a showcase page. The appearance switcher now uses it, so it works with the arrow keys and screen readers announce it as a radio group.

- [#270](https://github.com/umaraziz0/reusables-laravel/pull/270) [`b0eff91`](https://github.com/umaraziz0/reusables-laravel/commit/b0eff91adc60b63c1cb7b32d56b8d97b5d634353) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Scalpel now scans production and staging servers every hour and emails DEV_EMAIL when it finds HIGH or CRITICAL intrusion evidence or cannot finish a scan. Each server sends one email per new set of findings and one when they clear. Superadmins can preview the email at /emails/scalpel-alert.

- [#285](https://github.com/umaraziz0/reusables-laravel/pull/285) [`134f5e3`](https://github.com/umaraziz0/reusables-laravel/commit/134f5e34f8fce4f04b7faeb5429024606c71321b) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Add a ScrollArea component for regions that scroll on their own, with scrollbars that match the theme in place of the browser's. Scrolling stays native, so the wheel, touch, find in page and the keyboard work as before: a region with nothing focusable inside becomes a tab stop that scrolls with the arrow, Page and Home/End keys. Give it a fixed or a maximum height. Choose the vertical, horizontal or both axes, when the scrollbars show, edge fades that appear while there is more to scroll (set `--scroll-area-fade` to match a card or other surface), and a log mode that keeps new lines in view with a "Jump to latest" button. A new Scroll Area page in the components sidebar shows each of these.
  
  The list in SearchSelectField, the mobile menu in SiteHeader and Table now scroll with it. A table wider than its container can be scrolled from the keyboard, and focus rings in the mobile menu are no longer cut off.

- [#274](https://github.com/umaraziz0/reusables-laravel/pull/274) [`2566670`](https://github.com/umaraziz0/reusables-laravel/commit/25666702370b328bddacea8fc6e654a89ff16d40) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Add an AreaChart component for dashboards, built on vue-echarts like BarChart. Pass rows, the column to plot along the axis and the series columns; it supports stacked areas, smooth, straight or stepped lines, currency or percent formatting, gaps for missing values, loading and empty states, and follows light and dark mode. Preview it under Charts → Area Chart in /components.

- [#272](https://github.com/umaraziz0/reusables-laravel/pull/272) [`c38321c`](https://github.com/umaraziz0/reusables-laravel/commit/c38321ce834e0635531c34daf805b2b2f74cdb0a) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Add a BarChart component for dashboards, built on vue-echarts. Pass rows, the column to plot along the axis and the series columns; it supports stacked and horizontal bars, value labels on the bars, currency or percent formatting, loading and empty states, and follows light and dark mode. Preview it under Charts → Bar Chart in /components.

- [#284](https://github.com/umaraziz0/reusables-laravel/pull/284) [`4e20577`](https://github.com/umaraziz0/reusables-laravel/commit/4e205777fa64001c79bb56d878441af45efa6747) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Add a NumberInput component for quantities, prices and other numbers. It keeps a numeric value while it shows text formatted for a locale, such as `$4.50`, `15%` or `1.234,50 €`, and a form submits the plain number. ArrowUp and ArrowDown step the value, Shift and Page Up or Page Down take larger steps, Home and End jump to the bounds, and typed values are clamped to `min` and `max` when Enter or leaving the field commits them. It works inside Field, so a required error or an error from the server shows under it. A new Number Input page in the components sidebar shows bounds, steps, formats, locales, the mouse wheel, scrubbing, disabled and read-only states, validation, controlled and controller use, and forms.
  
  The new NumberField form component wraps it with a label, description and error, like the other form fields, and `v-model` gives a number, or null when it is empty.

## 0.18.0

### Minor Changes

- [#248](https://github.com/umaraziz0/reusables-laravel/pull/248) [`1bd0b85`](https://github.com/umaraziz0/reusables-laravel/commit/1bd0b857d9046ff3d3b8ce8aeaa7d373f4a10832) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Adds a PasswordField form component, so users can show or hide the typed password before submitting. Submitting the form hides the password again, and the caret stays in place when toggling. It is built on a new Password Input UI component wrapping UI SDK's Password Input, and both have preview pages.
  
  InputField's `type` now accepts only text-like types (`text`, `email`, `number`, `search`, `tel`, `url`). Use PasswordField for passwords.

- [#257](https://github.com/umaraziz0/reusables-laravel/pull/257) [`a7aae35`](https://github.com/umaraziz0/reusables-laravel/commit/a7aae35852f20dffcfc74c796ccb6173f5346786) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Web errors now show a branded error page with the status, a short explanation, and a way back home. API and JSON errors are unchanged, and server errors still show the debug screen when debug is on.

- [#253](https://github.com/umaraziz0/reusables-laravel/pull/253) [`a003bea`](https://github.com/umaraziz0/reusables-laravel/commit/a003beaa32b6a7a9bbda50d1eb3e0f11333d5f23) Thanks [@umaraziz0](https://github.com/umaraziz0)! - The local Herd site now runs on HTTPS by default, so passkeys and Inertia history encryption work on the .test site in development. Run `herd init` (or `herd secure`) once, and Vite serves over HTTPS with Herd's certificate.

- [#255](https://github.com/umaraziz0/reusables-laravel/pull/255) [`771ca6c`](https://github.com/umaraziz0/reusables-laravel/commit/771ca6c0bd55613353944328ce15e0d037723f66) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Pages can share one site header and footer. `SiteHeader` shows the app logo on the left and the site's navigation on the right, with link groups that open a panel on desktop and a drawer on small screens. `SiteFooter` shows the logo, a short tagline, the site's link columns and a copyright line with the app name. Both define their links in the component, so every page shows the same ones; edit the component to change them. Preview each on its own Site Header and Site Footer component page.

- [#256](https://github.com/umaraziz0/reusables-laravel/pull/256) [`843486b`](https://github.com/umaraziz0/reusables-laravel/commit/843486b2d9eabd594e28e549bd54fcaf1b756f5c) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Add a File Input UI component and two single-file form fields: FileField (a button) and FileDropzoneField (drag and drop or paste). Both show the chosen file with a remove button, explain rejected files, and show server errors like other fields. Each has a showcase page.

### Patch Changes

- [#259](https://github.com/umaraziz0/reusables-laravel/pull/259) [`28a18ed`](https://github.com/umaraziz0/reusables-laravel/commit/28a18ed3d7ee7654c5e1e59ca08d3d9c69d9193d) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Pagination now stays on one line on phones: below 640px it shows only the Previous and Next steps (and First and Last, when used) around the current page, and every page link returns on wider screens.

- [#251](https://github.com/umaraziz0/reusables-laravel/pull/251) [`3d24a7a`](https://github.com/umaraziz0/reusables-laravel/commit/3d24a7ad14f33e418da7701a6667106d68591e60) Thanks [@umaraziz0](https://github.com/umaraziz0)! - Setup now installs a pinned `skills` CLI that Dependabot keeps up to date, instead of the latest unreviewed release.

## 0.17.0

### Minor Changes

- [#244](https://github.com/umaraziz0/reusables-laravel/pull/244) [`aeeb20c`](https://github.com/umaraziz0/reusables-laravel/commit/aeeb20c2fddc227fe89225a312230af6e1ff6b66) Thanks [@umaraziz0](https://github.com/umaraziz0)! - The Data Fetching preview is now a small dashboard built on Inertia alone: widgets load in parallel after the page renders, a failing widget shows a retry without breaking the page, and the lowest widget loads only when scrolled into view. Effect and TanStack Query are no longer dependencies, so new projects don't need the Effect lint wrapper (`effect-tsgo`) or the Effect Oxlint plugin. The JSON endpoint behind the old preview, `/components/data-fetching/users`, is removed. The Data Mutation preview now uses its own `DataMutationPreviewController` and `DataMutationRequest`, so `UserController` and `StoreUserRequest` are free for your own code. The API response types in `resources/js/types/api/ApiResponse.ts` are now plain TypeScript, ready to copy into frontends that consume the API. Inertia history encryption is now on by default when `APP_URL` uses HTTPS (override with `INERTIA_ENCRYPT_HISTORY`), and logging out or deleting the account clears the history, so the back button can't show a signed-out user's pages. Leave it off on plain-HTTP sites: browsers can't encrypt there, and every Inertia visit would fail.

### Patch Changes

- [#243](https://github.com/umaraziz0/reusables-laravel/pull/243) [`42c7efa`](https://github.com/umaraziz0/reusables-laravel/commit/42c7efa89a617f69fcd3a8075ae56eb708cb0d0a) Thanks [@umaraziz0](https://github.com/umaraziz0)! - `composer setup` now installs agent skills with the latest skills CLI instead of 1.8.1, which could no longer restore the locked `ui-sdk` skill. Skills are no longer installed for the `pi` agent; setup targets Claude Code, Cursor, OpenCode and Codex.

- [#240](https://github.com/umaraziz0/reusables-laravel/pull/240) [`8a06ce4`](https://github.com/umaraziz0/reusables-laravel/commit/8a06ce445e152a2f950459b5754f5f1a27684a4b) Thanks [@umaraziz0](https://github.com/umaraziz0)! - The data mutation preview now shows server errors, expired sessions and network failures in place, keeping the typed values, and adds an "Unexpected error" scenario to try it.

## 0.16.0

### Minor Changes

- [#238](https://github.com/umaraziz0/reusables-laravel/pull/238) [`91666e5`](https://github.com/umaraziz0/reusables-laravel/commit/91666e57ea999bc8f889185b51b8007da3e222fa) Thanks [@umaraziz0](https://github.com/umaraziz0)! - New components and examples, and release notes now come from Changesets instead of release-please.
  
  - **Date pickers:** `DatePickerField` and `DateRangePickerField`, with DD/MM/YYYY input masking and styled calendar parts.
  - **CaptchaField:** Cloudflare Turnstile, with retries for failed loads and token refresh after server errors.
  - **Tabs** and **Scorecard** components, with showcase pages. Scorecard supports a trend, a description and a loading state.
  - **Data Mutation example:** an Inertia form with Precognition validation that creates a user and returns a `UserResource`.
  - **CheckboxField** gets a `label` slot for rich content such as links.
  - Health and Horizon alerts go to `DEV_EMAIL`. Failed job notifications are replaced by Nightwatch alerts.
  - Fixes: the Data Mutation form clears after a successful save, addon icons in input group, menu, select and nav are sized correctly, and tab lists scroll instead of clipping.

## [0.15.0](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.14.0...reusables-laravel-v0.15.0) (2026-12-07)


### Features

* **api:** add effect-based API client and users fetcher ([0bf33d7](https://github.com/umaraziz0/reusables-laravel/commit/0bf33d738311832a30f59c20c888d47f91223a59))
* **api:** classify API client failures by reason ([d97bbed](https://github.com/umaraziz0/reusables-laravel/commit/d97bbedcea5f38374ace4edbe0387a84204b32af))
* **components:** add data fetching preview with TanStack Query and Effect ([98617bf](https://github.com/umaraziz0/reusables-laravel/commit/98617bf83982140375856dd23db1704422ed9565))
* **components:** add Data Fetching showcase page ([8a2b495](https://github.com/umaraziz0/reusables-laravel/commit/8a2b49576fcb154476ed51e51a114c7003707b3c)), closes [#188](https://github.com/umaraziz0/reusables-laravel/issues/188)
* **components:** add showcase pages for the remaining ui components ([db5e68e](https://github.com/umaraziz0/reusables-laravel/commit/db5e68e63d340117f2dcf386a9264b976d881b78))
* **components:** add showcase pages for the remaining ui components ([f9c09d4](https://github.com/umaraziz0/reusables-laravel/commit/f9c09d438e808bbe309784f85efa9bed3cf53631))
* **components:** add Skeleton showcase page ([88fea10](https://github.com/umaraziz0/reusables-laravel/commit/88fea1003093bd0685af9c75ea02be586dbf4d02))
* **components:** add Skeleton showcase page ([271694f](https://github.com/umaraziz0/reusables-laravel/commit/271694f28f2e62c19ff968b97423c6ae2ab17bb2)), closes [#187](https://github.com/umaraziz0/reusables-laravel/issues/187)
* **components:** add styled Collapsible wrappers ([e070857](https://github.com/umaraziz0/reusables-laravel/commit/e0708576672822a453dcfb654ae797e73fd51467))
* **seeders:** seed demo users with Indonesian phone numbers ([92a6949](https://github.com/umaraziz0/reusables-laravel/commit/92a694949cf490d34f775ef10aed8375ecdcd945))
* **users:** add paginated users endpoint for the data fetching preview ([3205672](https://github.com/umaraziz0/reusables-laravel/commit/320567292998e1070a2aeb1cb28f0bf8c2ac4c37))


### Bug Fixes

* **cache:** serialize the array cache store like redis ([5e0f2fc](https://github.com/umaraziz0/reusables-laravel/commit/5e0f2fc7d881356821858a00075b24a003611dd2))
* **components:** animate the components sidebar Form group ([576b8da](https://github.com/umaraziz0/reusables-laravel/commit/576b8da6c545a5f94c298b4e6ca413ef95f5148c))
* **components:** give a rendered Button a single element root ([5f8eb84](https://github.com/umaraziz0/reusables-laravel/commit/5f8eb8402c5432c3950385c1b2f1e31d366f452f))
* **components:** keep the combobox popup inside the available height ([a3baa0e](https://github.com/umaraziz0/reusables-laravel/commit/a3baa0e89af9a858c51f041456414b18f3ff700d))
* **components:** open comboboxes at the selected item ([2b6b434](https://github.com/umaraziz0/reusables-laravel/commit/2b6b43489ac84eb190febcac938376544bbe00b7))
* **components:** replace leftover reka-ui patterns on migrated parts ([6ff5821](https://github.com/umaraziz0/reusables-laravel/commit/6ff58212f1a83a761a3056091ec7ea78cb1ff759))
* **components:** stop open dialogs and menus shifting the layout ([c6c6c1b](https://github.com/umaraziz0/reusables-laravel/commit/c6c6c1b8e9199d8029b3d4a4470b5de03da304d9))
* **composables:** track the scroller height with a ResizeObserver ([2738214](https://github.com/umaraziz0/reusables-laravel/commit/27382140c749d75232965f2c54f708cc3221fc71))
* **lint:** run effect lint rules through the effect-tsgo wrapper ([d6d507b](https://github.com/umaraziz0/reusables-laravel/commit/d6d507b55dbe18a46b41b936c36632eb30c4c120))
* **seeders:** guard demo users by environment and survive soft deletes ([6e40d32](https://github.com/umaraziz0/reusables-laravel/commit/6e40d32dfb50408d0555df8449a41c521d221ff7))
* **sidebar:** close the mobile drawer on Inertia navigation ([9fdc38e](https://github.com/umaraziz0/reusables-laravel/commit/9fdc38e40d6dd99b66ecc574531f28b08deb55cb))
* **sidebar:** close the mobile drawer on Inertia navigation ([98cf5f9](https://github.com/umaraziz0/reusables-laravel/commit/98cf5f95006449a399cc0549a6c88ac774dcb563)), closes [#211](https://github.com/umaraziz0/reusables-laravel/issues/211)
* **styles:** restore project tokens lost in the ui-sdk migration ([c3bf7f2](https://github.com/umaraziz0/reusables-laravel/commit/c3bf7f2b3ea4a4a0eee24b281e2d6bfa7cbaf641))


### Code Refactoring

* **api:** build the response envelope in one ApiResponse class ([0591922](https://github.com/umaraziz0/reusables-laravel/commit/05919223e8081590166f0867aa09a1851bf13441))
* **api:** keep simulated latency out of the API client ([597c858](https://github.com/umaraziz0/reusables-laravel/commit/597c858b0df344df1e1a32d4b15cb1391c633b5c))
* **api:** read the error envelope with Effect.option ([084dbf0](https://github.com/umaraziz0/reusables-laravel/commit/084dbf07e56618213181454740d8c482596cfc73))
* **api:** run queries on a shared ManagedRuntime ([a47e6b9](https://github.com/umaraziz0/reusables-laravel/commit/a47e6b905e106742faeb3791b3e5098ac9310d5f))
* **components:** bind TableEmpty's colspan directly ([352d078](https://github.com/umaraziz0/reusables-laravel/commit/352d0785952cc6a1ab4f5b6671f320327d3906d4))
* **components:** bind v-model straight to ui-sdk ([8fef338](https://github.com/umaraziz0/reusables-laravel/commit/8fef338ace3dcee2fe4f49b25073e5773b28413c))
* **components:** build input groups on ui-sdk InputGroup ([f6f787d](https://github.com/umaraziz0/reusables-laravel/commit/f6f787d34c9535163aefa05d6d8a722d83ae1ccf))
* **components:** drop the singleRoot helper and unused render slots ([03d20b4](https://github.com/umaraziz0/reusables-laravel/commit/03d20b4a2f30e85c7a6b270fb05232849b970c75))
* **components:** drop virtualization from PhoneNumberField ([b8f243d](https://github.com/umaraziz0/reusables-laravel/commit/b8f243dc9e5b923f3974d825901e306794b6e8b8))
* **components:** follow ui-sdk part names and composition trees ([789e94c](https://github.com/umaraziz0/reusables-laravel/commit/789e94c04c1f249dde20f825fbfd4a4560be14d6))
* **components:** forward Button slots in the template and keep ui-sdk's type default ([d0f8c1e](https://github.com/umaraziz0/reusables-laravel/commit/d0f8c1e485f4a21fcf061685e1e1d736b753db68))
* **components:** give SidebarMenuButton an href that renders an Inertia Link ([73e8cfe](https://github.com/umaraziz0/reusables-laravel/commit/73e8cfea2b9b8d10f1118a2b1e0d497e05b61ba7))
* **components:** import `cn` from the `cn` package ([95ef177](https://github.com/umaraziz0/reusables-laravel/commit/95ef17769b42c5dc85548882dea9a82ddc4c8262))
* **components:** let Pagination's page pass through to ui-sdk ([e5f2802](https://github.com/umaraziz0/reusables-laravel/commit/e5f280258c04f7c239183a0d6ee87bcc5ab32fc3))
* **components:** migrate base components to `@ui-sdk/vue` ([29a8fb6](https://github.com/umaraziz0/reusables-laravel/commit/29a8fb6f60fee10790bd122d22a6eef39464293a)), closes [#192](https://github.com/umaraziz0/reusables-laravel/issues/192)
* **components:** move combobox to ui-sdk and drop reka-ui ([f801253](https://github.com/umaraziz0/reusables-laravel/commit/f80125379e880a513bc09f970689239a0a28009c))
* **components:** move input group addon styles into an InputGroupAddon part ([b958814](https://github.com/umaraziz0/reusables-laravel/commit/b9588143f6beb8de56eeaa8aebc48641d9b8b64f))
* **components:** move pagination to ui-sdk ([97bdf4e](https://github.com/umaraziz0/reusables-laravel/commit/97bdf4e955e66dd374bb00c9c11855943e8b1d37)), closes [#192](https://github.com/umaraziz0/reusables-laravel/issues/192)
* **components:** move switch, radio group and accordion to ui-sdk ([02c4d41](https://github.com/umaraziz0/reusables-laravel/commit/02c4d4114d98f065797db5d8760a79ede5dc6bac)), closes [#192](https://github.com/umaraziz0/reusables-laravel/issues/192)
* **components:** point the header's right nav links at the homepage ([362c9ef](https://github.com/umaraziz0/reusables-laravel/commit/362c9ef70dbbba75b2f6940a78b1181ee7fcaae7))
* **components:** point the sidebar footer links at the homepage ([a0ae77e](https://github.com/umaraziz0/reusables-laravel/commit/a0ae77edcf670371dd001532bf12bb55b8d4ad33))
* **components:** re-export MenuGroup, MenuRadioGroup and PaginationItem from ui-sdk ([fdb581f](https://github.com/umaraziz0/reusables-laravel/commit/fdb581f09aa22896cbf40719e01a97524908f421))
* **components:** render BreadcrumbLink as an Inertia Link and update the ui rule ([a0d2428](https://github.com/umaraziz0/reusables-laravel/commit/a0d24281b7fc378e540b691a92a998e711b50f77))
* **components:** replace the footer and header resource links with one Home link ([599ad4f](https://github.com/umaraziz0/reusables-laravel/commit/599ad4fc8f11f03617142327f180a387c94e69a1))
* **components:** share the searchable combobox popup ([f352a03](https://github.com/umaraziz0/reusables-laravel/commit/f352a035e17af16c7e1c8d4dece0d02e5d3b40ab))
* **components:** use ui-sdk parts directly where our wrapper added nothing ([f45a7ee](https://github.com/umaraziz0/reusables-laravel/commit/f45a7ee006d990d40966c5564b691deef74a182e))
* **components:** use ui-sdk's Accordion root directly ([5460f52](https://github.com/umaraziz0/reusables-laravel/commit/5460f522c1869af432ecb39e1700a5829940ef13))
* **components:** virtualize SearchSelectField with TanStack Virtual ([a28ed0a](https://github.com/umaraziz0/reusables-laravel/commit/a28ed0a451c6fd8b244253a46bc133063723f88d))
* **composables:** measure the scroller in useVirtualRows ([338e0eb](https://github.com/umaraziz0/reusables-laravel/commit/338e0eb1328f1d09470b711dcd44c2a857facd1e))
* remove lint workarounds in `User` and `PasskeyVerify` ([f87eec6](https://github.com/umaraziz0/reusables-laravel/commit/f87eec6acdcc6366b2723254d5f1c68302f6daf3))
* **types:** model API responses and pagination as effect schemas ([3cf8527](https://github.com/umaraziz0/reusables-laravel/commit/3cf852741281a42a01b99a8716d100defa9dd459))
* **types:** simplify API response schemas ([5f6bc1f](https://github.com/umaraziz0/reusables-laravel/commit/5f6bc1faa276027065997d64e3f816012d5abca1))


### Build System

* **deps-dev:** bump @interfere/landmines from 0.3.1 to 0.4.0 ([32fbfce](https://github.com/umaraziz0/reusables-laravel/commit/32fbfce4cf4a2fb1d7338b55fe66530f9b80f723))
* **deps-dev:** bump @interfere/landmines from 0.3.1 to 0.4.0 ([400eb40](https://github.com/umaraziz0/reusables-laravel/commit/400eb40a6eb2febcab55634cd37c5ad50f9e44a4))
* **deps-dev:** bump @oxlint/plugins from 1.95.0 to 1.96.0 ([e39476d](https://github.com/umaraziz0/reusables-laravel/commit/e39476db34ca9b126588116341bd49e38b246095))
* **deps-dev:** bump @oxlint/plugins from 1.95.0 to 1.96.0 ([9708aa0](https://github.com/umaraziz0/reusables-laravel/commit/9708aa0a893083a45072beff6d53014620878784))
* **deps-dev:** bump @vizejs/vite-plugin from 0.815.0 to 0.821.0 ([8502997](https://github.com/umaraziz0/reusables-laravel/commit/85029975eab320b2d3ca2abb0d8c772fe20cd656))
* **deps-dev:** bump @vizejs/vite-plugin from 0.815.0 to 0.821.0 ([a1f0ef1](https://github.com/umaraziz0/reusables-laravel/commit/a1f0ef1c110bf765b6dfa02a062644b42a2f3365))
* **deps-dev:** bump laravel/boost from 2.10.4 to 2.11.0 ([d4af1ad](https://github.com/umaraziz0/reusables-laravel/commit/d4af1ad3129c29332a5107a6ef7d830890f268b6))
* **deps-dev:** bump laravel/boost from 2.10.4 to 2.11.0 ([a9d5da0](https://github.com/umaraziz0/reusables-laravel/commit/a9d5da060a33d7efa4c06fe2baa901c82cb03aa2))
* **deps-dev:** bump tsrs from 7.1.0-beta.tsrs5 to 7.1.0-beta.tsrs7 ([644c237](https://github.com/umaraziz0/reusables-laravel/commit/644c237473c6a618159259d43718ff5fc9f29f3f))
* **deps-dev:** bump tsrs from 7.1.0-beta.tsrs5 to 7.1.0-beta.tsrs7 ([6b4d816](https://github.com/umaraziz0/reusables-laravel/commit/6b4d816c0a1e87b4ed924d63044cae0b537ae000))
* **deps-dev:** bump vize from 0.815.0 to 0.821.0 ([927ac79](https://github.com/umaraziz0/reusables-laravel/commit/927ac791e805198269f40bf5b59c584c369c68ba))
* **deps-dev:** bump vize from 0.815.0 to 0.821.0 ([c701eb7](https://github.com/umaraziz0/reusables-laravel/commit/c701eb7efa0f44d682c791a2f3787fd501a236e0))
* **deps:** bump @lucide/vue from 1.83.0 to 1.85.0 ([d28f076](https://github.com/umaraziz0/reusables-laravel/commit/d28f07614b4bea821112755cdedd0170d4ca7bba))
* **deps:** bump @lucide/vue from 1.83.0 to 1.85.0 ([7ca3af0](https://github.com/umaraziz0/reusables-laravel/commit/7ca3af00ca8b75d6401f3d3f9cfa4aabcf67bd38))
* **deps:** bump @rollup/rollup-linux-x64-gnu from 4.68.9 to 4.69.2 ([692ae7d](https://github.com/umaraziz0/reusables-laravel/commit/692ae7d9ff2f47a0f9d413045e6da07f5b99d3c2))
* **deps:** bump @rollup/rollup-linux-x64-gnu from 4.68.9 to 4.69.2 ([27a3430](https://github.com/umaraziz0/reusables-laravel/commit/27a343085e93834182ec3b9913fba553a9bf7314))
* **deps:** bump @rollup/rollup-win32-x64-msvc from 4.68.9 to 4.69.2 ([e009646](https://github.com/umaraziz0/reusables-laravel/commit/e009646314bfbc4b110bdf4a7937e806b56924fd))
* **deps:** bump @rollup/rollup-win32-x64-msvc from 4.68.9 to 4.69.2 ([eb5d850](https://github.com/umaraziz0/reusables-laravel/commit/eb5d85053e17a8c1e56c28e9c3f9d4da48be09a6))
* **deps:** bump laravel/nightwatch from 1.30.6 to 1.30.7 ([7cbc2bc](https://github.com/umaraziz0/reusables-laravel/commit/7cbc2bcb081b1f3da3ff1a553d82b853c6d1bdb9))
* **deps:** bump laravel/nightwatch from 1.30.6 to 1.30.7 ([35cedc6](https://github.com/umaraziz0/reusables-laravel/commit/35cedc69ed10cd309d0ad6f06a13331bdf8cb150))
* **deps:** bump spatie/laravel-activitylog from 5.1.5 to 5.1.6 ([69f826c](https://github.com/umaraziz0/reusables-laravel/commit/69f826cdf8be78b5baaaa05c576336156fac10e2))
* **deps:** bump spatie/laravel-activitylog from 5.1.5 to 5.1.6 ([bd0b0b4](https://github.com/umaraziz0/reusables-laravel/commit/bd0b0b46ed09aa48247b33bce48aa910ba04864d))
* **deps:** bump spatie/laravel-permission from 8.5.1 to 8.5.2 ([dcc4e35](https://github.com/umaraziz0/reusables-laravel/commit/dcc4e356e09cb5068f2dfd874726bf0ae7d595a0))
* **deps:** bump spatie/laravel-permission from 8.5.1 to 8.5.2 ([9ef0fac](https://github.com/umaraziz0/reusables-laravel/commit/9ef0fac55675b2df34de7305f274c32b7b2b8bf5))
* **deps:** drop shadcn and define the data-state variants in app.css ([dc189d9](https://github.com/umaraziz0/reusables-laravel/commit/dc189d985e4747159c29b160a76b9ae419b4d7b9))

## [0.14.0](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.13.1...reusables-laravel-v0.14.0) (2026-12-01)


### Features

* **ui:** add breadcrumbs component showcase page ([2485503](https://github.com/umaraziz0/reusables-laravel/commit/24855039269b103337abcb4d1ca3f13785f94a2b))
* **ui:** add breadcrumbs component showcase page ([4da8e29](https://github.com/umaraziz0/reusables-laravel/commit/4da8e29e5275390eedb79c2bb8e88d9758974eb6)), closes [#135](https://github.com/umaraziz0/reusables-laravel/issues/135)


### Bug Fixes

* **security:** leave upgrade-insecure-requests out of the testing CSP ([ce80699](https://github.com/umaraziz0/reusables-laravel/commit/ce806992666750807df0878b087b92c622a8158d))
* **security:** unblock browser-test form submits; track the verify-app skill ([77bb4b7](https://github.com/umaraziz0/reusables-laravel/commit/77bb4b76366ac4d4ba9602e46c2809d3395b13d3))

## [0.13.1](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.13.0...reusables-laravel-v0.13.1) (2026-11-30)


### Build System

* **php:** upgrade to PHP 8.6 ([2e19172](https://github.com/umaraziz0/reusables-laravel/commit/2e191722faa5be9b5d6df60576bf293f2144c6ab)), closes [#131](https://github.com/umaraziz0/reusables-laravel/issues/131)
* **php:** upgrade to PHP 8.6 ([#177](https://github.com/umaraziz0/reusables-laravel/issues/177)) ([3c1e2b3](https://github.com/umaraziz0/reusables-laravel/commit/3c1e2b3bec60c37c0f83f5a965c04e419e1df61c)), closes [#131](https://github.com/umaraziz0/reusables-laravel/issues/131)

## [0.13.0](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.12.0...reusables-laravel-v0.13.0) (2026-11-30)


### Features

* **http:** trust proxies from TRUSTED_PROXIES ([a1ecdbe](https://github.com/umaraziz0/reusables-laravel/commit/a1ecdbe2538d46c8993a7971967241a7510ea481))
* **http:** trust proxies from TRUSTED_PROXIES ([#153](https://github.com/umaraziz0/reusables-laravel/issues/153)) ([1b35f73](https://github.com/umaraziz0/reusables-laravel/commit/1b35f73594b67ed40523130e78abbdfcd50dea78))


### Bug Fixes

* **auth:** follow DOM order for tab focus on login and register ([edbba24](https://github.com/umaraziz0/reusables-laravel/commit/edbba240b01be8bdf70b22b74255c788e7611cd7)), closes [#171](https://github.com/umaraziz0/reusables-laravel/issues/171)
* **frontend:** fix Vue template issues Vize lint reports ([867b8d3](https://github.com/umaraziz0/reusables-laravel/commit/867b8d3b84449f9cfe01c5f0877c411158509e95)), closes [#171](https://github.com/umaraziz0/reusables-laravel/issues/171)
* **passkeys:** suggest a passkey name each time the form opens ([7658439](https://github.com/umaraziz0/reusables-laravel/commit/7658439587faffe276e88ce2c0c73e0cdfe41ded)), closes [#171](https://github.com/umaraziz0/reusables-laravel/issues/171)


### Code Refactoring

* **frontend:** use oxlint- suppression comments in templates ([3ef8f81](https://github.com/umaraziz0/reusables-laravel/commit/3ef8f8114714cb5a3ba6989c5ceedbf47561ee7e)), closes [#171](https://github.com/umaraziz0/reusables-laravel/issues/171)


### Build System

* **deps:** bump actions/create-github-app-token from 3.3.0 to 3.4.0 in the github-actions group across 1 directory ([86c4670](https://github.com/umaraziz0/reusables-laravel/commit/86c4670597ac6ec032feb3fa75ca6ef2fdf6b586))
* **frontend:** add fontaine for optimized font fallbacks ([16ca88f](https://github.com/umaraziz0/reusables-laravel/commit/16ca88f3fb77400a20fe1a7049de9488fe19a98f))
* **frontend:** lint Vue templates with Vize and remove Vite Doctor ([8342a8c](https://github.com/umaraziz0/reusables-laravel/commit/8342a8c76be6820f8ab4f23fe69c5c72650d9ea2)), closes [#171](https://github.com/umaraziz0/reusables-laravel/issues/171)
* **frontend:** remove @shadcn/lint ([68eca70](https://github.com/umaraziz0/reusables-laravel/commit/68eca708c67fc25137528cdefab01c54f9dbbdac)), closes [#171](https://github.com/umaraziz0/reusables-laravel/issues/171)
* **frontend:** remove ESLint ([4e2cf70](https://github.com/umaraziz0/reusables-laravel/commit/4e2cf70837df6e05e93ca6cc862ab96e380c08f4)), closes [#171](https://github.com/umaraziz0/reusables-laravel/issues/171)
* **frontend:** remove the typescript package ([f89d88e](https://github.com/umaraziz0/reusables-laravel/commit/f89d88e441c994f9fa55324ea9d0a69528a79148))
* **frontend:** remove the typescript package ([c49c1ca](https://github.com/umaraziz0/reusables-laravel/commit/c49c1caae3872a450d22bc78b581647ada72a4d4)), closes [#171](https://github.com/umaraziz0/reusables-laravel/issues/171)
* **frontend:** replace ESLint, vue-tsc and Vite Doctor with Vize ([d1b2d61](https://github.com/umaraziz0/reusables-laravel/commit/d1b2d616be2f7f059d2597e0e69d2997f8684089))
* **frontend:** type-check on TypeScript 7.1 and compile SFCs with Vize ([801b072](https://github.com/umaraziz0/reusables-laravel/commit/801b072774b7d2df8b30fb0c2a0d9d2ca806de4e)), closes [#171](https://github.com/umaraziz0/reusables-laravel/issues/171)
* **frontend:** type-check with tsrs ([75a5286](https://github.com/umaraziz0/reusables-laravel/commit/75a5286c52798c7a78c7c17bf96db646f9549b65)), closes [#171](https://github.com/umaraziz0/reusables-laravel/issues/171)

## [0.12.0](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.11.1...reusables-laravel-v0.12.0) (2026-11-26)


### Features

* **media:** add dimension limits to ValidImage ([576b339](https://github.com/umaraziz0/reusables-laravel/commit/576b33907e8c03d9f0ec21a6eec0dab6916d756c)), closes [#140](https://github.com/umaraziz0/reusables-laravel/issues/140)
* **media:** add dimension limits to ValidImage ([#152](https://github.com/umaraziz0/reusables-laravel/issues/152)) ([cec7b9d](https://github.com/umaraziz0/reusables-laravel/commit/cec7b9df82b8026dd0fad95736d6e0eef1d16b1b))
* **media:** keep avif as an allowed image type ([e015629](https://github.com/umaraziz0/reusables-laravel/commit/e015629146e1dbdeae6bcebb2c30407d2e49e707))
* **queue:** fork Horizon workers with queue-prefork ([665c89d](https://github.com/umaraziz0/reusables-laravel/commit/665c89d170845910728df7cdbe38f1c617dc2cc0)), closes [#126](https://github.com/umaraziz0/reusables-laravel/issues/126)
* **queue:** fork Horizon workers with queue-prefork ([#149](https://github.com/umaraziz0/reusables-laravel/issues/149)) ([6ba2b88](https://github.com/umaraziz0/reusables-laravel/commit/6ba2b8861bb63ae9a3608c3f1939992e2e0ed320)), closes [#126](https://github.com/umaraziz0/reusables-laravel/issues/126)
* **queue:** split Horizon supervisors and make queues toggleable ([#151](https://github.com/umaraziz0/reusables-laravel/issues/151)) ([ac070d0](https://github.com/umaraziz0/reusables-laravel/commit/ac070d0822752cfd5c82373a8ec4d58444fea3a4)), closes [#148](https://github.com/umaraziz0/reusables-laravel/issues/148)

## [0.11.1](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.11.0...reusables-laravel-v0.11.1) (2026-11-18)


### Bug Fixes

* **vue-query:** register `QueryClient` - fixes devtools error ([335460a](https://github.com/umaraziz0/reusables-laravel/commit/335460a649ebfcc78b3d0ff097f462c598372ad6))
* **vue-query:** register `QueryClient` - fixes devtools error ([5902c11](https://github.com/umaraziz0/reusables-laravel/commit/5902c11aaf9b2b1b17fbece476696217b488d48c))
* **vue-query:** register QueryClient so dev pages render ([#137](https://github.com/umaraziz0/reusables-laravel/issues/137)) ([335460a](https://github.com/umaraziz0/reusables-laravel/commit/335460a649ebfcc78b3d0ff097f462c598372ad6))

## [0.11.0](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.10.0...reusables-laravel-v0.11.0) (2026-11-18)


### Features

* **components:** exclude component previews in production ([d0dbf4e](https://github.com/umaraziz0/reusables-laravel/commit/d0dbf4e3f290f5e1335febb2976cb0f5e9a1dce3))
* **components:** leave preview pages out of the production build ([f6c6149](https://github.com/umaraziz0/reusables-laravel/commit/f6c61494f92f6b3079af25c1e7ecb5ab92620743)), closes [#125](https://github.com/umaraziz0/reusables-laravel/issues/125)
* **components:** return 404 for component previews in production ([5956568](https://github.com/umaraziz0/reusables-laravel/commit/595656851ec6826c6860b4d566b47e4cb51500de))


### Bug Fixes

* **components:** drop the extra wrapper on three preview pages ([329137a](https://github.com/umaraziz0/reusables-laravel/commit/329137a74034193133e1a6c92b6ca904401485d1))
* **components:** keep the preview header on one line on mobile ([1fcb7a5](https://github.com/umaraziz0/reusables-laravel/commit/1fcb7a5a9ee2800f9e4934c899bed902cb3e0c3b))
* **components:** make preview pages consistent and fix the mobile header ([5dcb0c6](https://github.com/umaraziz0/reusables-laravel/commit/5dcb0c69049e93a0d77df23f796d988dcb71a510))
* **components:** match preview titles to their sidebar names ([1cb878b](https://github.com/umaraziz0/reusables-laravel/commit/1cb878b621c58694a1b3abc837bbe4f0693aa462))
* **components:** restore collapsible trigger styling in the preview ([fdcdd40](https://github.com/umaraziz0/reusables-laravel/commit/fdcdd402eb8391a5ac45662e8cea80a0bea3ca87))
* **components:** use the shared h3 section label on form previews ([cc40c9f](https://github.com/umaraziz0/reusables-laravel/commit/cc40c9ff05a4d3426b6725f89c590e7215040037))

## [0.10.0](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.9.0...reusables-laravel-v0.10.0) (2026-11-18)


### Features

* **frontend:** add Vite Doctor to frontend checks ([#117](https://github.com/umaraziz0/reusables-laravel/issues/117)) ([99efdce](https://github.com/umaraziz0/reusables-laravel/commit/99efdce93114fa72fbb45aaa39690f7a2019a0d9))


### Bug Fixes

* **boost:** keep the `inertia-vue` guideline as Markdown ([62b994f](https://github.com/umaraziz0/reusables-laravel/commit/62b994f2c0ac727bc4d536f247ce91717094c8a9))
* **components:** fix the Vue findings `vite-doctor` reports ([b3a59d8](https://github.com/umaraziz0/reusables-laravel/commit/b3a59d88a60ce76b8d8a7ad0b2ee98c8e7e9d214))
* **users:** escape LIKE wildcards in user search on SQLite ([8785d31](https://github.com/umaraziz0/reusables-laravel/commit/8785d318ebed0f0bcdafb9b6c361eba952052978))
* **users:** escape LIKE wildcards in user search on SQLite ([6e253a4](https://github.com/umaraziz0/reusables-laravel/commit/6e253a41ae6c8498d28c3d59b085494e066d2fba))

## [0.9.0](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.8.0...reusables-laravel-v0.9.0) (2026-11-16)


### Features

* **components:** add `Collapsible`, `Pagination` and `Table` to the components sidebar ([10e073d](https://github.com/umaraziz0/reusables-laravel/commit/10e073d93329fd2b1c7bff8c9cabfe4c3b1710f8))
* **components:** add `Pagination` showcase page ([5b8600d](https://github.com/umaraziz0/reusables-laravel/commit/5b8600ddca135fd450297c85bcda2d961fc8f766))
* **components:** add `Table` and `Pagination` showcase pages ([67d6186](https://github.com/umaraziz0/reusables-laravel/commit/67d6186793b94c1ba61acd5107d2529808d1cd54))
* **components:** add `Table` showcase page with server-side pagination ([6ccfa2a](https://github.com/umaraziz0/reusables-laravel/commit/6ccfa2ab23b7818cc22502470d56a226536aa913))
* **components:** add shadcn `Pagination` ([75cdf28](https://github.com/umaraziz0/reusables-laravel/commit/75cdf2838c7e88541df28a78276514f715ebc70a))
* **components:** add shadcn `Table` ([1b68b9c](https://github.com/umaraziz0/reusables-laravel/commit/1b68b9cffa602d1f3226a52bbed272293fb72c41))
* **components:** add shadcn `Table` and `Pagination` ([#111](https://github.com/umaraziz0/reusables-laravel/issues/111)) ([aecf738](https://github.com/umaraziz0/reusables-laravel/commit/aecf738a90f7ee160cd1a8c36fb3e0cf2a0c4fb4))


### Bug Fixes

* **components:** give `Table` and `Pagination` pages a single root element ([4c37d07](https://github.com/umaraziz0/reusables-laravel/commit/4c37d07ff0728848a14f223e86d2d9646988d80e))

## [0.8.0](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.7.1...reusables-laravel-v0.8.0) (2026-11-16)


### Features

* **user:** add soft deletes to users ([f742ac4](https://github.com/umaraziz0/reusables-laravel/commit/f742ac4b921d1f597065110cd1570560021f0db7))
* **user:** add soft deletes to users ([#107](https://github.com/umaraziz0/reusables-laravel/issues/107)) ([fe5dc7a](https://github.com/umaraziz0/reusables-laravel/commit/fe5dc7a62768a7b6273f97a672589a31be3604f7))

## [0.7.1](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.7.0...reusables-laravel-v0.7.1) (2026-11-16)


### Bug Fixes

* **console:** require a description in starter:init ([f73c649](https://github.com/umaraziz0/reusables-laravel/commit/f73c6494a30eea6eb6d8739f9c69cba74bcfb98d))
* **release:** stop bumping composer.json so releases keep composer.lock current ([28d9235](https://github.com/umaraziz0/reusables-laravel/commit/28d92352a60ac81b609eb05bece0b543d8ecc79c))
* **setup:** build the frontend in composer run setup ([34a9903](https://github.com/umaraziz0/reusables-laravel/commit/34a99035979c3203987faef2700d1289181d2339))
* template setup flow for new projects ([#105](https://github.com/umaraziz0/reusables-laravel/issues/105)) ([c5b9e00](https://github.com/umaraziz0/reusables-laravel/commit/c5b9e00ec2318e70ef14d69a593021a6b75d4330))

## [0.7.0](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.6.0...reusables-laravel-v0.7.0) (2026-11-16)


### Features

* **components:** add `SwitchField` and move component browser tests to Vitest ([c5ba228](https://github.com/umaraziz0/reusables-laravel/commit/c5ba228e83dc2d757538344b94358d5179ba0b0e))
* **components:** add shadcn `Switch` component ([ca0c3b6](https://github.com/umaraziz0/reusables-laravel/commit/ca0c3b6ad1f98038f3a281a9ffe54a9c288bbae8))
* **components:** create `SwitchField` component ([62c58d0](https://github.com/umaraziz0/reusables-laravel/commit/62c58d09f51b2e066c0d733b48b8920b6a2e9c57))
* **console:** add starter:init to turn a clone into a new project ([a19e9c4](https://github.com/umaraziz0/reusables-laravel/commit/a19e9c4446ffdf61549ec13a379c8a8869361a78))
* **lang:** add Indonesian translations ([3e397dd](https://github.com/umaraziz0/reusables-laravel/commit/3e397ddf151e7bf0db35887285a5e3d0dd8af078))
* **seeders:** seed roles and a local superadmin on setup ([5d6c12c](https://github.com/umaraziz0/reusables-laravel/commit/5d6c12c54d9f36babd41b4ba18321515d3f6a335))


### Bug Fixes

* **console:** lowercase the composer package name in starter:init ([633d66c](https://github.com/umaraziz0/reusables-laravel/commit/633d66cfb234122de0381e85f0c11d6d11a9008e))
* **console:** refresh the composer.lock hash after starter:init ([53be541](https://github.com/umaraziz0/reusables-laravel/commit/53be5413e0e1a5a2d67034871f85bc638f4d36e9))
* **health:** check only the queues Horizon works ([dcdb1df](https://github.com/umaraziz0/reusables-laravel/commit/dcdb1df237e85b94d548942638abbd298e6af9e3))
* **lang:** move vendor translations so lang/ is loaded ([8e81379](https://github.com/umaraziz0/reusables-laravel/commit/8e81379827002faf2468fddd3f760870ecfc4780))
* **rules:** translate the phone number field name ([d01bee0](https://github.com/umaraziz0/reusables-laravel/commit/d01bee03200e980ac5a8a3d23e0056d1eb1b97f3))
* **schedule:** schedule health heartbeats and telescope pruning ([4c8a249](https://github.com/umaraziz0/reusables-laravel/commit/4c8a249b17255c0c4986fb55579743ffadd1436b))

## [0.6.0](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.5.0...reusables-laravel-v0.6.0) (2026-11-14)


### Features

* **components:** add `CheckboxField` with boolean v-model ([2ad9b78](https://github.com/umaraziz0/reusables-laravel/commit/2ad9b780fa582c9532f9161482a7fc9e2976efd2))
* **components:** add `CheckboxField` with boolean v-model ([1d90fb8](https://github.com/umaraziz0/reusables-laravel/commit/1d90fb8df94dcbea18e1b68f862cf3de1a671cbf))
* **components:** add `RadioField` built on shadcn `RadioGroup` ([9d2c0f3](https://github.com/umaraziz0/reusables-laravel/commit/9d2c0f377738546562b143688a7adce1060ad691))
* **components:** add `RadioField` built on shadcn `RadioGroup` ([1900a2d](https://github.com/umaraziz0/reusables-laravel/commit/1900a2dc37bf17ec30c57c42d40332d49ede5c0e))
* **components:** add shadcn `radio-group` ([135b5b0](https://github.com/umaraziz0/reusables-laravel/commit/135b5b0d0f27b1a0245e831d31b0994a2a442684))


### Bug Fixes

* **components:** link `RadioField` option descriptions to their radios ([5fefb23](https://github.com/umaraziz0/reusables-laravel/commit/5fefb2309763e1f63ff38b6cae033a811939985f))

## [0.5.0](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.4.0...reusables-laravel-v0.5.0) (2026-11-14)


### Features

* **components:** add `TextareaField` with optional character counter ([e5b541b](https://github.com/umaraziz0/reusables-laravel/commit/e5b541b9a9c6575b31c80c26a4e4038e6ce58fab))
* **components:** add `TextareaField` with optional character counter ([7f0588e](https://github.com/umaraziz0/reusables-laravel/commit/7f0588e469d69c584aafc6f22d71c726e2f048c4))
* **components:** add shadcn-vue `Field` ([80e3cc5](https://github.com/umaraziz0/reusables-laravel/commit/80e3cc527db502ce199ea452edf9c76c0f25e32a))


### Bug Fixes

* **components:** give `InputField` a `disabled` prop so Field dims the label ([63de974](https://github.com/umaraziz0/reusables-laravel/commit/63de974f9d7d844d31ae9182d78d2a112152879e))
* **components:** mark form fields data-disabled so Field dims the label ([a90921c](https://github.com/umaraziz0/reusables-laravel/commit/a90921c3803559d9de665169f8076cb7632287ff))
* **security:** allow eval in CSP while New Debug Bar is active ([9081c42](https://github.com/umaraziz0/reusables-laravel/commit/9081c42e11a31e780f0fa86b8aee43088b218d08))
* **security:** allow eval in CSP while New Debug Bar is active ([cbcdf5a](https://github.com/umaraziz0/reusables-laravel/commit/cbcdf5a1c972314451869ce3d5d9ac57e0661d94))

## [0.4.0](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.3.0...reusables-laravel-v0.4.0) (2026-11-13)


### Features

* **components:** add `PhoneNumberField` ([c662e17](https://github.com/umaraziz0/reusables-laravel/commit/c662e173f10af44388f01081817debd4b69a8745))
* **components:** add `PhoneNumberField` preview page ([5c473ab](https://github.com/umaraziz0/reusables-laravel/commit/5c473abe2982731a71cbbb8e3a4d360bd9353f48))
* **components:** create custom `PhoneNumberField` component ([091a5e8](https://github.com/umaraziz0/reusables-laravel/commit/091a5e86ef578cdc44e0963505817ec6e67ec878))


### Bug Fixes

* **components:** forward form attribute to PhoneNumberField dial code ([8046e69](https://github.com/umaraziz0/reusables-laravel/commit/8046e69f6f71206474b264b2634db1a9a3344264))
* **components:** make dropdown trigger cursor pointer in `PhoneNumberField` ([586bdcd](https://github.com/umaraziz0/reusables-laravel/commit/586bdcdd8e75404633bc717bb6b56ea558167e84))
* **data:** correct Guyana's dial code and American Samoa's name ([0438a4b](https://github.com/umaraziz0/reusables-laravel/commit/0438a4b1314e4368dffbbdcdba8d9372d2742dc4))
* **security:** allow the Vite dev server in CSP whenever it is running ([77f4ea1](https://github.com/umaraziz0/reusables-laravel/commit/77f4ea1ebac288cf5c0e375ecadd3b61bbf17485))

## [0.3.0](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.2.0...reusables-laravel-v0.3.0) (2026-10-27)


### Features

* **components:** add `InputGroupField` ([8d25e3e](https://github.com/umaraziz0/reusables-laravel/commit/8d25e3ea17979623bc7e65276d46fc9b7871b219))
* **components:** add shadcn-vue `InputGroup` ([6180590](https://github.com/umaraziz0/reusables-laravel/commit/6180590653b49a655b7a718691f2fbd62e879677))
* **components:** create custom `InputGroupField` component ([415f11e](https://github.com/umaraziz0/reusables-laravel/commit/415f11eeb52f723929ee11178fc16009052bc931))


### Bug Fixes

* **components:** default `InputGroupButton` to type="button" ([cc2498d](https://github.com/umaraziz0/reusables-laravel/commit/cc2498d6ceeaa9d32fbf89db803976168393216e))
* **layout:** fix `ComponentsSidebar` to default open when child item is active ([058180a](https://github.com/umaraziz0/reusables-laravel/commit/058180a22c787e3a701b48102e34348e5e68c5a5))

## [0.2.0](https://github.com/umaraziz0/reusables-laravel/compare/reusables-laravel-v0.1.0...reusables-laravel-v0.2.0) (2026-10-21)


### Features

* **components:** add email spell checker to `InputField` ([f76c4be](https://github.com/umaraziz0/reusables-laravel/commit/f76c4be93929039fc3337f3f6fd89107e9b197ec))
* **components:** add SearchSelectField preview page ([77283cf](https://github.com/umaraziz0/reusables-laravel/commit/77283cf220d4f8129bd47fff624851962ac41ec1))
* **components:** add SelectField form component and preview page ([64d94af](https://github.com/umaraziz0/reusables-laravel/commit/64d94afb0d51bbbb19ec8f85092e676b9807ec8a))
* **components:** add virtualized SearchSelectField ([54c7d96](https://github.com/umaraziz0/reusables-laravel/commit/54c7d96ef5f53b9d0795bb647a4bcfc8076b4c65))
* **components:** add virtualized SearchSelectField form component ([b54ed89](https://github.com/umaraziz0/reusables-laravel/commit/b54ed89bcaa8e033b0a8b7bbe667712861ff6269))
* **config:** add package configuration and bootstrap wiring ([2d36992](https://github.com/umaraziz0/reusables-laravel/commit/2d369927896b772088910d42f3938b72b91180ff))
* **database:** add migrations, seeders and user search schema ([f260ebb](https://github.com/umaraziz0/reusables-laravel/commit/f260ebb7a5094e5b633817047098e30d2b3711ef))
* port reusable backend features ([2358ce1](https://github.com/umaraziz0/reusables-laravel/commit/2358ce1ccd3b89311c910061b412f4c0add996db))
* **ui:** port component library onto the newer starter kit UI ([02d5d5a](https://github.com/umaraziz0/reusables-laravel/commit/02d5d5a6945a72461e3e6a7d7e3aefee5b97bcb6))


### Bug Fixes

* **components:** add a11y attributes to `SearchSelectField` ([d6b5163](https://github.com/umaraziz0/reusables-laravel/commit/d6b5163a89c821848999003345cde1d45e3aaf80))
* **components:** reduce required indicator spacing on input fields ([7f44bac](https://github.com/umaraziz0/reusables-laravel/commit/7f44bac60cf658a7e8bf513b0f6dfb9a99ad68ee))
* **components:** remove regular Select field comparison ([870f1c8](https://github.com/umaraziz0/reusables-laravel/commit/870f1c8088936a587f95344b1a69be456b2a606d))
* **components:** rename & optimize `InputField` ([ee1b566](https://github.com/umaraziz0/reusables-laravel/commit/ee1b566adbd27633598fc95ac9d5acc7c9ad8379))
* **components:** update shadcn `Select` ([c5c3539](https://github.com/umaraziz0/reusables-laravel/commit/c5c35397ee1725a037ea773268d93d0fd52e7a06))
* **components:** update shadcn collapsible & accordion ([bb6c079](https://github.com/umaraziz0/reusables-laravel/commit/bb6c079ce0e37b2c5d281371b53edff8382ec496))
* **components:** update shadcn components ([d6eb513](https://github.com/umaraziz0/reusables-laravel/commit/d6eb5133b875d62557e671ffb60c2614387549b3))
* **layout:** fix components layout submenu item when sidebar retracted ([3d52bf6](https://github.com/umaraziz0/reusables-laravel/commit/3d52bf61b418f8372b55fbf96b50fbcdea248dac))
* **layout:** fix components sidebar collapsible ([f4af59a](https://github.com/umaraziz0/reusables-laravel/commit/f4af59a1a653eab336b0fab3e06c2f5120e0438d))
