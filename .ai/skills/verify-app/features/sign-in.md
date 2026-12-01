# Sign in and out

A registered user signs in with email and password and lands on the dashboard. A wrong password shows an error and keeps them on the login page. Signing out from the sidebar user menu returns them to the public home page.

## Sub-features

- `login-ok`: valid credentials redirect to `/dashboard`.
- `login-fail`: a wrong password shows `These credentials do not match our records.`
- `password-toggle`: the eye button (`Show password`, then `Hide password`) shows and hides the password.
- `remember-me`: the `#remember` checkbox.
- `forgot-password`: the `Forgot your password?` link opens `/forgot-password`.
- `passkey-login`: the passkey sign-in block on the login page. Headless Chromium has no authenticator, so it is not driven.
- `two-factor-challenge`: users with 2FA enabled go to `/two-factor-challenge` after the password step. It needs a 2FA secret and a form submission, so prove it with `tests/Feature/Auth/AuthenticationTest.php`.
- `logout`: the user menu's `Log out` ends the session.

## How to get to it (user POV)

- Open `/login` directly, or choose `Log in` on the home page `/`. The login page links to `Sign up` and `Forgot your password?`.
- Visit any authenticated page, such as `/dashboard`, while logged out. It redirects to `/login`.
- Log out: open the user menu at the bottom of the sidebar and choose `Log out`.

## Driving it with drive.sh

Preconditions:

- Role `guest`. The prelude seeded `test@example.com` with password `password`.

- **Redirect when logged out.** Run `visit("/dashboard")->assertPathIs("/login");`.
- **Log in.** Run:
  ```php
  $page = visit("/login")->type("email", "test@example.com")->type("password", "password");
  $page->screenshot(fullPage: false, filename: "login-filled");
  $page->press("Log in")->assertPathIs("/dashboard")->assertNoJavaScriptErrors();
  ```
  The dashboard renders with `Dashboard` in the breadcrumb.
- **Wrong password.** Run `visit("/login")->type("email", "test@example.com")->type("password", "wrong")->press("Log in")->assertPathIs("/login")->assertSee("These credentials do not match our records.");`.
- **Password toggle.** Run `visit("/login")->assertAttribute("#password", "type", "password")->click("[aria-label=\"Show password\"]")->assertAttribute("#password", "type", "text")->click("[aria-label=\"Hide password\"]")->assertAttribute("#password", "type", "password");`.
- **Links.** Run `visit("/login")->assertSee("Remember me")->click("Forgot your password?")->assertPathIs("/forgot-password");`.
- **Log out.** After logging in, run `$page->click("[data-test=sidebar-menu-button]")->click("[data-test=logout-button]")->assertPathIs("/");`, then `visit("/dashboard")->assertPathIs("/login");`.

## Gotchas

- `actingAs` (role `user` or `superadmin`) skips the login form. Use role `guest` when the login itself is under test.
- At 390 px the sidebar is off-canvas, so `sidebar-menu-button` is hidden until the sidebar opens. Drive logout at desktop width, or open the sidebar first with its trigger.
- The test cache is an in-memory array, so login throttling resets on every drive.
- Form submission is a known harness gap (see SKILL.md). `Log in`, `wrong password` and `Log out` are form submissions. On 2026-11-19 `Log in` POSTed, but `/dashboard` then threw `AuthenticationException` and the browser went back to `/login`. Prove these with `tests/Feature/Auth/AuthenticationTest.php`, and report the browser journey as blocked.
- `/dashboard` also requires a verified email. The seeded users are verified.
- Verified in the browser on 2026-12-01: the home page `Log in` link, the redirect to `/login` when logged out, both directions of the password toggle, `Remember me` and the `Forgot your password?` link. `Log in` still hit the form-submission gap.
