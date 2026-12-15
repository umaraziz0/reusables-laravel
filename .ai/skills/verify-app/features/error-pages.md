# Error pages

A web request that fails with a 4xx or 5xx status shows the app's error page instead of Laravel's default screen. It has the public site header and footer, `Error <status>`, a short title and message, and a `Go home` button that opens `/`. JSON and API requests, validation errors (422) and responses the app builds on purpose keep their own body. While debug is on, server errors (5xx) keep Laravel's own response.

## Sub-features

- `error-copy`: 403 shows `Access denied`, 404 `Page not found`, 419 `Page expired`, 429 `Too many requests`, 500 `Server error` and 503 `Down for maintenance`. Any other 4xx falls back to `Request failed` and any other 5xx to `Server error`. The tab title is the error title.
- `error-maintenance`: on 503 the button reads `Try again` and reloads the page, because the home page is down too.
- `error-go-home`: `Go home` opens `/`.
- `error-debug`: on a site with debug on, such as a local one, 5xx responses show Laravel's debug screen or plain error view. Drives can't show this: the drive server turns debug off for every request.

## How to get to it (user POV)

- Open any URL that doesn't exist, such as `/no-such-page`, signed in or not.
- As a signed-in non-superadmin, open `/components`: it shows the 403 page.

## Driving it with drive.sh

Preconditions:

- Role `guest` for the 404, `user` for the 403.
- Debug is off during drive requests, whatever `.env` or `config(["app.debug" => true])` says, so a real 5xx shows this page.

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

- **Real 5xx.** With role `guest`, run:
  ```php
  \Illuminate\Support\Facades\Route::middleware("web")->get("/_drive-500", fn () => throw new \RuntimeException("boom"));
  \Illuminate\Support\Facades\Route::middleware("web")->get("/_drive-503", fn () => abort(503));
  visit("/_drive-500")->assertSeeIn("[data-slot=error-page-status]", "Error 500")->assertSee("Server error")->assertSee("Go home");
  visit("/_drive-503")->assertSeeIn("[data-slot=error-page-status]", "Error 503")->assertSee("Down for maintenance")->assertSee("Try again");
  ```
- **Every status.** Use the preview's `Status` select (see [component-previews.md](./component-previews.md)).

## Gotchas

- The page's content is `[data-slot=error-page]` and the status line is `[data-slot=error-page-status]`. Scope assertions to them. The site header and footer sit outside `error-page`, and their links appear on other pages too.
- The page needs the Vite build. If it can't render, for example because the manifest is missing, the app falls back to Laravel's own error response.
- Verified on 2026-12-15: every recipe above, and the 404 for disabled previews.
