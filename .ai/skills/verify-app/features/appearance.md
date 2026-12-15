# Appearance

Users switch between light, dark and system themes with a three-option segmented control. It appears on Settings → Appearance and in the header of the `/components` previews. The choice applies at once by toggling the `dark` class on `<html>`, and survives a reload.

## Sub-features

- `theme-light`, `theme-dark`, `theme-system`: each option applies its theme. `Light` is selected until the user picks one.
- `theme-keyboard`: arrow keys move the selection and apply it.
- `theme-compact`: below 640 px, the components header shows the control as icons only. Their labels stay readable by screen readers.

## How to get to it (user POV)

- Open `/settings/appearance`, or choose `Appearance` in the settings navigation.
- Superadmins: use the control at the top right of any `/components/*` page.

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
- **Compact control on mobile.** Run:
  ```php
  $m = visit("/components/buttons")->resize(390, 844);
  dump($m->script("[...document.querySelectorAll(\"header > :last-child button\")].map(b => b.textContent.trim())"));
  ```
  The dump lists `Light`, `Dark` and `System`, because the labels stay in the DOM. To prove they are visually hidden, dump `getComputedStyle(b.querySelector("span")).position` for each button. It is `absolute` at 390 px and `static` at 1440 px.

- **Follow the system.** Run `$page = visit("/settings/appearance")->inDarkMode();` and dump the `dark` class. It is `false`, because `Light` is the default. Then `$page->click("System");` makes it `true`.
- **Keyboard and reload.** With `Light` selected, run `$page->navigate("/settings/appearance")->wait(1);`: it stays light. Then `$page->keys("[role=radio][aria-checked=true]", "ArrowRight")->wait(1);` selects `Dark`.

## Gotchas

- The control is `[role=radiogroup][aria-label=Appearance]` and its options are `[role=radio]`. Read the selection from `aria-checked`.

- The choice does not carry over between `visit()` calls, because each `visit()` opens a fresh browser context. Select the theme on each page you check, or stay on one page with `navigate()`.
- `System` follows the headless browser's colour scheme, which is light unless you call `inDarkMode()`.
- Verified on 2026-12-15: every recipe above, and Dark from the components header at 390 px.
