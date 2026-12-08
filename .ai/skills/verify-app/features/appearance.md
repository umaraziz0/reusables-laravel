# Appearance

Users switch between light, dark and system themes with a three-button tab control. It appears on Settings → Appearance and in the header of the `/components` previews. The choice applies at once by toggling the `dark` class on `<html>`.

## Sub-features

- `theme-light`, `theme-dark`, `theme-system`: each button applies its theme.
- `theme-compact`: below 640 px, the components header shows the tabs as icons only. Their labels stay readable by screen readers.

## How to get to it (user POV)

- Open `/settings/appearance`, or choose `Appearance` in the settings navigation.
- Superadmins: use the tabs at the top right of any `/components/*` page.

## Driving it with drive.sh

Preconditions:

- Role `user` for the settings page, `superadmin` for the components header.

- **Switch to dark in settings.** Run:
  ```php
  $page = visit("/settings/appearance")->assertSee("Appearance settings");
  $page->click("Dark");
  dump(["dark" => $page->script("document.documentElement.classList.contains(\"dark\")"), "stored" => $page->script("localStorage.getItem(\"appearance\")")]);
  $page->screenshot(fullPage: false, filename: "appearance-dark");
  ```
  The dump shows `dark => true` and `stored => "dark"`.
- **Back to light.** Run `$page->click("Light");`. The dump of the same expression shows `dark => false`.
- **Compact tabs on mobile.** Run:
  ```php
  $m = visit("/components/buttons")->resize(390, 844);
  dump($m->script("[...document.querySelectorAll(\"header > :last-child button\")].map(b => b.textContent.trim())"));
  ```
  The dump lists `Light`, `Dark` and `System`, because the labels stay in the DOM. To prove they are visually hidden, dump `getComputedStyle(b.querySelector("span")).position` for each button. It is `absolute` at 390 px and `static` at 1440 px.

## Gotchas

- Each button also sets an `appearance` cookie, and the app restores the theme from it on the next page load. It still does not carry over between `visit()` calls, because each `visit()` opens a fresh browser context. Click the tab on each page you check, or stay on one page with `navigate()`.
- `System` follows the headless browser's colour scheme, which is light.
- Verified on 2026-12-08: Dark, System and Light in settings, with the stored value and the cookie; Dark from the components header; and the compact tabs at 390 px and 1440 px.
