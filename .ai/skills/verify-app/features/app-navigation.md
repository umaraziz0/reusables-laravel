# App navigation

Signed-in pages share the app sidebar: the app logo and `Dashboard` at the top, then `Home` and the user menu at the bottom. The user menu offers `Settings` and `Log out`. On desktop the sidebar sits beside the page. On mobile it opens as a drawer from the header's sidebar trigger and closes by itself after the user follows a link in it.

## Sub-features

- `nav-links`: `Dashboard` opens `/dashboard`, and `Home` opens the public home page `/`.
- `nav-user-menu`: the user menu's `Settings` opens `/settings/profile`. Its `Log out` is covered in [sign-in.md](./sign-in.md).
- `nav-mobile-drawer`: below the mobile breakpoint, the sidebar trigger opens the drawer, and following a link in it closes the drawer.

## How to get to it (user POV)

- Sign in and open any app page, such as `/dashboard` or `/settings/profile`.
- On a phone, tap the sidebar icon at the top left to open the drawer.

## Driving it with drive.sh

Preconditions:

- Role `user` (any signed-in, verified user).

- **Mobile drawer.** Run:
  ```php
  $p = visit("/settings/profile")->resize(390, 844);
  $p->click("[data-sidebar=\"trigger\"]")->assertVisible("[data-mobile=\"true\"]");
  $p->screenshot(fullPage: false, filename: "nav-mobile-open");
  $p->click("[data-mobile=\"true\"] a:has-text(\"Dashboard\")")->assertPathIs("/dashboard")->assertMissing("[data-mobile=\"true\"]")->assertNoJavaScriptErrors();
  ```
  The drawer lists the app name, `Dashboard` and `Home`, and is gone after the navigation.
- **Desktop links and user menu.** Run:
  ```php
  $d = visit("/dashboard")->resize(1440, 900);
  $d->click("[data-test=sidebar-menu-button]")->click("Settings")->assertPathIs("/settings/profile");
  $d->click("Home")->assertPathIs("/");
  ```

## Gotchas

- The drawer is the element with `data-mobile="true"`. It exists only while open, so `assertMissing` proves it closed.
- `assertSeeIn("[data-mobile=\"true\"]", "Dashboard")` fails with a strict-mode violation, because the drawer also holds a hidden tooltip with the same text. Dump the drawer's `innerText`, or click `a:has-text("Dashboard")` as above.
- The `/components` previews use their own sidebar, which closes on navigation the same way. `tests/Browser/MobileSidebarTest.php` guards both.
- Verified on 2026-12-10: the mobile drawer opens and closes after following `Dashboard`, and on desktop the user menu's `Settings` and the `Home` link navigate.
