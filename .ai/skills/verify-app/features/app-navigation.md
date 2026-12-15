# App navigation

Signed-in pages share the app sidebar: the app logo and `Dashboard` at the top, then `Home` and the user menu at the bottom. The user menu offers `Settings` and `Log out`. The header shows the page's breadcrumb. On desktop the sidebar sits beside the page and collapses to icons. On mobile it opens as a drawer from the header's sidebar trigger and closes by itself after the user follows a link in it.

## Sub-features

- `nav-links`: `Dashboard` opens `/dashboard`, and `Home` opens the public home page `/`. Signed in, the home page shows a `Dashboard` link instead of `Log in` and `Register`.
- `nav-user-menu`: the user menu's `Settings` opens `/settings/profile`. Its `Log out` is covered in [sign-in.md](./sign-in.md).
- `nav-collapse`: on desktop, the header's sidebar trigger, or Cmd+B (Ctrl+B outside Apple devices), collapses the sidebar to icons and expands it again. The choice survives a reload.
- `nav-mobile-drawer`: below the mobile breakpoint, the sidebar trigger opens the drawer, and following a link in it closes the drawer.

## How to get to it (user POV)

- Sign in and open any app page, such as `/dashboard` or `/settings/profile`.
- On a phone, tap the sidebar icon at the top left to open the drawer.

## Driving it with drive.sh

Preconditions:

- Role `user` (any signed-in user; `/dashboard` also needs a verified email).

- **Mobile drawer.** Run:
  ```php
  $p = visit("/settings/profile")->resize(390, 844);
  $p->click("[data-sidebar=\"trigger\"]")->assertVisible("[data-mobile=\"true\"]");
  $p->screenshot(fullPage: false, filename: "nav-mobile-open");
  $p->click("[data-mobile=\"true\"] a:has-text(\"Dashboard\")")->assertPathIs("/dashboard")->assertMissing("[data-mobile=\"true\"]")->assertNoJavaScriptErrors();
  ```
  The drawer lists the app name, `Dashboard`, `Home` and the user menu, and is gone after the navigation.
- **Desktop links and user menu.** Run:
  ```php
  $d = visit("/dashboard")->resize(1440, 900);
  $d->click("[data-test=sidebar-menu-button]")->click("Settings")->assertPathIs("/settings/profile");
  $d->click("Home")->assertPathIs("/");
  ```

- **Collapse on desktop.** Run:
  ```php
  $d = visit("/dashboard")->resize(1440, 900);
  $state = "document.querySelector(\"[data-slot=sidebar]\").dataset.state";
  $d->click("[data-sidebar=\"trigger\"]")->wait(1); $clicked = $d->script($state);
  $d->navigate("/dashboard")->wait(1); $reloaded = $d->script($state);
  $d->keys("[data-sidebar=\"trigger\"]", "ControlOrMeta+b")->wait(1);
  dump([$clicked, $reloaded, $d->script($state)]);
  ```
  The dump shows `collapsed`, `collapsed`, `expanded`.

## Gotchas

- While the sidebar is collapsed its labels are hidden, so `click("Home")` times out. Expand it first.

- The drawer is the element with `data-mobile="true"`. It exists only while open, so `assertMissing` proves it closed.
- `assertSeeIn("[data-mobile=\"true\"]", "Dashboard")` fails with a strict-mode violation, because the drawer also holds a hidden tooltip with the same text. Dump the drawer's `innerText`, or click `a:has-text("Dashboard")` as above.
- The `/components` previews use their own sidebar, which closes on navigation the same way. `tests/Browser/MobileSidebarTest.php` guards both.
- Verified on 2026-12-15: the mobile drawer, collapsing by trigger and shortcut with the state kept after a reload, the user menu's `Settings` with the `Profile settings` breadcrumb, and `Home`.
