# Error pages

A web request that fails with a 4xx or 5xx status shows the app's error page instead of Laravel's default screen. It has the public site header and footer, `Error <status>`, a short title and message, and a `Go home` button that opens `/`. JSON and API requests, validation errors (422) and responses the app builds on purpose keep their own body. While debug is on, server errors (5xx) still show the debug screen.

## Sub-features

- `error-copy`: 403 shows `Access denied`, 404 `Page not found`, 419 `Page expired`, 429 `Too many requests`, 500 `Server error` and 503 `Down for maintenance`. Any other 4xx falls back to `Request failed` and any other 5xx to `Server error`. The tab title is the error title.
- `error-maintenance`: on 503 the button reads `Try again` and reloads the page, because the home page is down too.
- `error-go-home`: `Go home` opens `/`.
- `error-debug`: with debug on, 5xx responses show the debug screen. Preview the 5xx copy on `/components/error-page` (see [component-previews.md](./component-previews.md)).

## How to get to it (user POV)

- Open any URL that doesn't exist, such as `/no-such-page`, signed in or not.
- As a signed-in non-superadmin, open `/components`: it shows the 403 page.

## Driving it with drive.sh

Preconditions:

- Role `guest` for the 404, `user` for the 403.
- Drives run with `app.debug` on (from `.env`), so a real 5xx shows the debug screen, not this page. Drive the 5xx and 503 copy through the error-page preview instead.

- **404 and Go home.** With role `guest`, run:
  ```php
  $p = visit("/no-such-page")->resize(1440, 900);
  $p->assertSeeIn("[data-slot=error-page-status]", "Error 404")->assertSee("Page not found")->assertNoJavaScriptErrors();
  dump(["title" => $p->script("document.title")]);
  $p->screenshot(fullPage: false, filename: "errors-404");
  $p->click("Go home")->assertPathIs("/");
  $m = visit("/no-such-page")->resize(390, 844)->assertSee("Page not found");
  dump(["overflowX" => $m->script("document.documentElement.scrollWidth - innerWidth")]);
  $m->screenshot(fullPage: false, filename: "errors-404-mobile");
  ```
  The title reads `Page not found - <app name>` and `overflowX` is `0`.
- **403.** With role `user`, run `visit("/components/buttons")->assertSeeIn("[data-slot=error-page-status]", "Error 403")->assertSee("Access denied");`.

## Gotchas

- The page's root is `[data-slot=error-page]` and the status line is `[data-slot=error-page-status]`. Scope assertions to them: the site header and footer links appear on other pages too.
- The page needs the Vite build. If it can't render, for example because the manifest is missing, the app falls back to Laravel's own error response.
- Verified on 2026-12-10: the 404 at 1440 px and 390 px with `Go home` to `/`, the 403 for a plain user on `/components`, and the 404 for disabled previews.
