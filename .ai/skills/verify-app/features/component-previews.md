# Component previews

Superadmins browse 54 live UI component demos under `/components`. Each page uses the components layout: a sidebar of all previews in alphabetical order (chart and form items sit in the collapsible `Charts` and `Form` groups), a header with a breadcrumb and the appearance control, and a page heading named after the component. Previews exist only outside production. With `APP_ENV=production`, every `/components` route returns 404 and the build leaves the pages out.

## Sub-features

- `preview-access`: guests are sent to `/login`, non-superadmins get the `Error 403` / `Access denied` error page (see [error-pages.md](./error-pages.md)), superadmins see the page.
- `preview-index`: `/components` redirects to `/components/buttons`.
- `preview-pages`: these 54 pages render with a heading that matches the breadcrumb and no JS errors:
  - `accordion`, `alert`, `avatar`, `badges`, `breadcrumbs`, `buttons`, `card`, `collapsible`, `data-fetching`, `data-mutation`, `dialog`, `drawer`, `error-page`, `file-input`, `image`, `menu`, `navigation-menu`, `number-input`, `otp-input`, `pagination`, `password-input`, `popover`, `scorecard`, `scroll-area`, `segmented-control`, `separator`, `site-footer`, `site-header`, `skeleton`, `spinner`, `table`, `tabs`, `toast`, `tooltip`;
  - under `form/`: `input-field`, `input-group-field`, `number-field`, `password-field`, `phone-number-field`, `select-field`, `search-select-field`, `textarea-field`, `checkbox-field`, `radio-field`, `switch-field`, `date-picker-field`, `date-range-picker-field`, `file-field`, `file-dropzone-field`, `captcha-field`;
  - under `charts/`: `area-chart`, `bar-chart`, `line-chart`, `pie-chart`.
- `data-fetching`: `/components/data-fetching` is a dashboard on Inertia props. The page renders first; `stats` (three scorecards) and `users` (a paginated table) are deferred in separate groups and load in parallel. `Server error` rescues the users widget with `Users could not be loaded` and a Retry button while the stats stay, `Empty` shows "No users found.", and pagination reloads only the table and puts `?page=` in the URL. Every reload of the table shows the same skeleton as the first load, and the clicked scenario button highlights before the response arrives. `Latest sign-ups` is an optional prop behind `<WhenVisible>` and loads only once scrolled into view.
- `data-mutation`: `/components/data-mutation` creates a user through a form. `Success`, `Handled error` and `Unexpected error` pick the outcome. `Create user` on `Success` shows a `User created` alert listing the name and email, plus a `User created.` toast, clears the form, and stores nothing. On `Handled error` it shows `Request failed` with `The user could not be created. Please try again.` and keeps the typed values. On `Unexpected error` the server answers `500` and the page shows `Request failed` with `Something went wrong on the server. Please try again.`, stays on `/components/data-mutation` and keeps the typed values.
- `error-page`: `/components/error-page` embeds the real web error page (site header, `Error <status>`, title, message, footer) under a `Status` select that starts at `404 Not Found`. The options are 403, 404, 405 (fallback), 419, 429, 500, 502 (fallback) and 503. 405 falls back to `Request failed` and 502 to `Server error`. 503 shows `Down for maintenance` and a `Try again` button instead of `Go home`. On a site with debug on, this is the only way to see the 5xx copy.
- `captcha-field`: `/components/form/captcha-field` posts a Name and Message form with a Cloudflare Turnstile token in `captcha`. The server checks the token with Cloudflare only after the other fields pass. On success a `Message sent.` toast shows and the form and challenge reset. Without a Turnstile site key in the build, the widget shows `The verification challenge is not set up. Set VITE_TURNSTILE_SITE_KEY.` instead.
- `preview-interactions`: the overlay and input demos respond. The accordion expands, the dialog, drawer, menu and navigation menu open, the OTP input echoes its value, a toast shows, a tooltip appears on hover, a tab switches its panel, the site header shows its links on the right at 1440 px and opens the Products panel and in a drawer from its hamburger at 390 px, and the date picker masks typed digits to `DD/MM/YYYY`.
- `number-input`: the booking form on `/components/number-input` is checked by the server. Five tickets show `Only 4 tickets are left.`, and three show `Booked 3 tickets.`
- `preview-nav`: sidebar links switch pages without remounting the layout.
- `preview-mobile-header`: at 390 px the breadcrumb stays on one line and does not overlap the appearance control.
- `preview-disabled`: with previews disabled, `/components/*` returns 404 for everyone.

## How to get to it (user POV)

- Sign in as a superadmin and open `/components`, or any `/components/<name>`, `/components/form/<name>` or `/components/charts/<name>` URL.
- Inside the previews, use the sidebar: top-level items, or expand `Form` for the field previews and `Charts` for the charts.

## Driving it with drive.sh

Preconditions:

- Role `superadmin` (default), except the access checks.
- `doctor.sh` reports `build includes /components preview pages`.

- **Open and navigate.** Run:
  ```php
  $page = visit("/components")->assertPathIs("/components/buttons")->assertSee("Collapsible")->assertNoJavaScriptErrors();
  $page->script("document.querySelector(\"[data-slot=sidebar]\").dataset.persist = \"kept\"");
  $page->click("Alert")->assertPathIs("/components/alert");
  dump(["layoutKept" => $page->script("document.querySelector(\"[data-slot=sidebar]\")?.dataset.persist ?? null"), "crumb" => $page->script("document.querySelector(\"[data-slot=breadcrumb-page]\").textContent.trim()"), "h2" => $page->script("document.querySelector(\"h2\").textContent.trim()")]);
  $page->screenshot(fullPage: false, filename: "previews-alert-desktop");
  ```
  The dump shows `layoutKept => "kept"`, and `crumb` and `h2` both read `Alert`.
- **Every page.** Loop over the 54 paths. For each, run `visit("/components/" . $p)->assertNoJavaScriptErrors()` and compare the header crumb, `document.querySelector("header [data-slot=breadcrumb-page]")`, with `document.querySelector("h2")`. Dump the pairs that differ. The dump is empty.
- **Interactions.** Run:
  ```php
  visit("/components/accordion")->click("How long does shipping take?")->assertSee("Standard orders arrive in 3 to 5 business days.");
  visit("/components/dialog")->click("Open dialog")->assertSee("Welcome")->screenshot(fullPage: false, filename: "previews-dialog-open");
  visit("/components/drawer")->click("Right")->assertSee("Right drawer");
  visit("/components/menu")->click("Actions")->assertSee("Duplicate");
  visit("/components/navigation-menu")->click("Products")->assertSee("Analytics");
  visit("/components/otp-input")->type("[aria-label=\"One-time code\"]", "123456")->assertSee("Value: 123456");
  visit("/components/toast")->click("Success")->assertSee("Changes saved");
  visit("/components/tooltip")->hover("button:has-text(\"Top\")")->assertSee("Opens on the top");
  visit("/components/tabs")->click("[role=\"tablist\"][aria-label=\"Account settings\"] [role=\"tab\"]:has-text(\"Password\")")->assertSee("Change your password and sign out of other devices.")->click("Show sent mail")->assertSee("Current value: sent");
  $dp = visit("/components/form/date-picker-field")->typeSlowly("#due_date", "16102026")->assertValue("#due_date", "16/10/2026");
  $dp->keys("#due_date", "Enter")->assertSee("Current value: 2026-10-16");
  ```
  The static pages need no action: `avatar` shows `JD`, `card` shows `Project overview`, `separator` shows `Account settings`, `spinner` shows `Saving…`, `scorecard` shows `Total users` and `12,480`, and `date-range-picker-field` shows `Stay` with `Current value:`.
- **Popover, number input, segmented control, scroll area.** Run:
  ```php
  visit("/components/popover")->click("Share")->assertSee("Share this document")->click("[role=dialog] >> text=Cancel")->assertDontSee("Share this document");
  $n = visit("/components/number-input")->type("[data-test=tickets] [data-slot=number-input-control]", "5")->click("[data-test=booking-form] button[type=submit]")->assertSee("Only 4 tickets are left.");
  $n->type("[data-test=tickets] [data-slot=number-input-control]", "3")->click("[data-test=booking-form] button[type=submit]")->assertSee("Booked 3 tickets.");
  visit("/components/segmented-control")->click("[role=radiogroup][aria-label=Layout] [aria-label=Grid]")->assertAttribute("[role=radiogroup][aria-label=Layout] [aria-label=Grid]", "aria-checked", "true");
  visit("/components/scroll-area")->click("Jump to the end")->assertSeeIn("[data-test=tags-edge]", "Edge: end");
  ```
- **Data fetching.** Run:
  ```php
  $d = visit("/components/buttons")->resize(1440, 600)->navigate("/components/data-fetching")->assertSee("Showing 1–10 of")->assertNotPresent("[data-test=latest-users]")->assertNoJavaScriptErrors();
  $d->click("[data-slot=pagination] >> text=2")->assertSee("Showing 11–20 of");
  $d->click("Empty")->assertSee("No users found.");
  $d->click("Server error")->assertSee("Users could not be loaded");
  $d->script("document.getElementById(\"latest-users-heading\").scrollIntoView()");
  $d->assertPresent("[data-test=latest-users]");
  ```
  The drive prelude seeds 27 users, so page 1 reads `Showing 1–10 of 27`. Start on another page and `navigate` after `resize`: the default viewport is tall enough to show `Latest sign-ups` on first paint, which loads it at once.
- **Data mutation.** Run:
  ```php
  $m = visit("/components/data-mutation")->resize(1440, 900);
  $m->click("Handled error")->type("name", "Ada Lovelace")->type("email", "ada.preview@example.com")->type("password", "Zx7!kQm9@pL2#vR")->type("password_confirmation", "Zx7!kQm9@pL2#vR");
  $m->click("button[type=submit]")->assertSee("The user could not be created. Please try again.");
  $m->click("button[aria-pressed]:has-text(\"Success\")")->click("button[type=submit]")->assertSeeIn("[data-test=created-user]", "ada.preview@example.com");
  $m->screenshot(fullPage: false, filename: "previews-mutation-success");
  dump(\App\Models\User::query()->where("email", "ada.preview@example.com")->exists());
  ```
  The dump prints `false`: the save is simulated. After the success, dump the `name=value` of each `form input`: `name`, `email` and both passwords are empty again. After the `Handled error` submit they still hold the typed values.
- **Error page preview.** Run:
  ```php
  $page = visit("/components/buttons")->resize(1440, 900);
  $page->click("Error Page")->assertPathIs("/components/error-page")->assertNoJavaScriptErrors();
  $page->assertSeeIn("[data-slot=error-page-status]", "Error 404")->assertSee("Page not found")->assertSee("Go home");
  $page->click("#status")->click("[role=option]:has-text(\"503 Service Unavailable\")")->assertSeeIn("[data-slot=error-page-status]", "Error 503")->assertSee("Down for maintenance")->assertSee("Try again");
  $page->click("#status")->click("[role=option]:has-text(\"405\")")->assertSeeIn("[data-slot=error-page-status]", "Error 405")->assertSee("Request failed");
  $page->click("#status")->click("[role=option]:has-text(\"502\")")->assertSee("Server error");
  $page->screenshot(fullPage: false, filename: "previews-error-502");
  ```
  `document.title` reads `Error Page - <app name>`: the preview's own title wins over the embedded page's.
- **Captcha field.** Run:
  ```php
  \Illuminate\Support\Facades\Http::fake(["challenges.cloudflare.com/*" => \Illuminate\Support\Facades\Http::response(["success" => true])]);
  $c = visit("/components/form/captcha-field")->resize(1440, 900)->assertSee("Captcha Field");
  $c->wait(4);
  dump($c->script("[...document.querySelectorAll(\"input[name=captcha]\")].map(i => i.value.slice(0, 20))"));
  $c->type("name", "Ada")->type("message", "Hello")->click("button[type=submit]")->assertSee("Message sent.");
  dump(count(\Illuminate\Support\Facades\Http::recorded()));
  ```
  The first dump shows the Turnstile test token `XXXX.DUMMY.TOKEN.XXX`, and the second prints `1`: the server called siteverify once.
- **Charts group.** Run `$page->click("Charts")->wait(1)->click("Bar Chart")->assertPathIs("/components/charts/bar-chart")->wait(2);`, then take a screenshot and look at it: the bars are drawn after the page loads.
- **Form group.** Run `$page->click("Form")->wait(1)->click("Phone Number Field")->assertPathIs("/components/form/phone-number-field");`.
- **Mobile header.** Run:
  ```php
  $m = visit("/components/form/phone-number-field")->resize(390, 844);
  dump($m->script("(() => { const c = document.querySelector(\"[data-slot=breadcrumb]\").getBoundingClientRect(), t = document.querySelector(\"header > :last-child\").getBoundingClientRect(); return { crumbH: Math.round(c.height), gap: Math.round(t.left - c.right), overflowX: document.documentElement.scrollWidth - innerWidth }; })()"));
  $m->screenshot(fullPage: false, filename: "previews-phone-mobile");
  ```
  The dump shows `crumbH => 20`, `gap >= 0` and `overflowX => 0`.
- **Access.** With role `guest`, run `visit("/components/buttons")->assertPathIs("/login");`. With role `user`, run `visit("/components/buttons")->assertSee("Access denied");`.
- **Disabled previews.** Run `config(["app.component_previews" => false]); visit("/components/buttons")->assertSee("Page not found");`.

## Gotchas

- The `Charts` and `Form` sidebar groups start collapsed, so `assertSee("Input Field")` fails on `/components/buttons`. Each starts open on its own pages (`/components/charts/*`, `/components/form/*`). The open state is `data-open` on the `collapsible-trigger`. `Charts` comes first, so match the trigger by text. Opening and closing animate the panel's height, so `->wait(1)` before reading its layout.
- On `/components/data-mutation`, `Create user` is also the form's heading, and `press("Create user")` does not submit. Click `button[type=submit]`. `User created` is both the alert title and the toast, so assert inside `[data-test=created-user]`.
- The data-mutation password follows the registration rules, including the compromised check (see [registration.md](./registration.md)).
- The captcha page loads Turnstile's script from `challenges.cloudflare.com`, so it needs network access. The site key is baked into the build from `.env`. With Cloudflare's always-pass test site key, which `.env.example` sets, the hidden `captcha` inputs (the form's and the `Error` demo's) fill with a dummy token after a few seconds; the widget area itself renders blank in headless Chromium. Fake the server's siteverify call with `Http::fake` in the snippet: the drive server runs in the same process.
- The captcha page's `Error` demo always shows `The captcha verification failed. Please try again.`, so seeing that text proves nothing. Scope captcha error assertions to the form.
- Below 640 px the data-fetching pager shows only Previous, the current page and Next, so `[data-slot=pagination] >> text=2` finds page 2 only while it is current. Click page links at desktop width.
- The error-page preview embeds a second `<header>` (the site header) and an `<h1>`. The layout header and the `h2` come first in the DOM, so the breadcrumb and heading checks still work, but scope any other `header` selector to the layout.
- `[data-slot=sidebar]` exists only on desktop. At 390 px the sidebar is not in the DOM until opened.
- At 390 px the sidebar is off-canvas. Its `collapsible-trigger`s (Charts, Form) are then not in the visible flow, so `querySelectorAll` indexes shift. Match by text.
- The disabled-previews check only proves the backend 404. The production build is a separate `APP_ENV=production vp build`. Rebuild with `launch.sh` afterwards, or `doctor.sh` fails.
- The `breadcrumbs` page renders demo breadcrumbs in its body, with their own `breadcrumb-page` slots and `Components` and `Form` links. Scope selectors to `header [data-slot=...]`, and on that page click sidebar items through `[data-slot=sidebar]`.
- A build whose `APP_ENV` differs from the server's makes `/components/*` return 500 (`Unable to locate file in Vite manifest`).
- Verified on 2026-12-15: all 54 pages and every recipe above, including data mutation in all three scenarios with the form cleared after a success, and the error-page preview through all eight statuses.
