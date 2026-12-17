# Sign in and out

A registered user signs in with email and password and lands on the dashboard. A wrong password shows an error and keeps them on the login page. Signing out from the sidebar user menu returns them to the public home page.

## Sub-features

- `login-ok`: valid credentials redirect to `/dashboard`, or to the page the user was sent to `/login` from.
- `login-fail`: a wrong password shows `These credentials do not match our records.`
- `login-throttle`: the sixth attempt within a minute shows the `Error 429` / `Too many requests` page.
- `password-toggle`: the eye button (`Show password`, then `Hide password`) shows and hides the password.
- `remember-me`: the `#remember` checkbox. It is a `<button role="checkbox">`, so read `aria-checked`, not `checked`.
- `forgot-password`: the `Forgot your password?` link opens `/forgot-password`. Sending shows `We have emailed your password reset link.` The emailed link opens the reset form; saving a new password returns to `/login` with `Your password has been reset.`
- `passkey-login`: the `Sign in with passkey` button on the login page. Headless Chromium has no authenticator, so a successful sign-in is unreachable in a drive.
- `two-factor-challenge`: users with 2FA enabled go to `/two-factor-challenge` after the password step. They enter a 6-digit code, or choose `login using a recovery code` and enter one of their recovery codes.
- `logout`: the user menu's `Log out` ends the session.

## How to get to it (user POV)

- Open `/login` directly, or choose `Log in` on the home page `/`. The login page links to `Sign up` and `Forgot your password?`.
- Visit any authenticated page, such as `/dashboard`, while logged out. It redirects to `/login`.
- Log out: open the user menu at the bottom of the sidebar and choose `Log out`.

## Driving it with drive.sh

Preconditions:

- Role `guest`. The prelude seeded `test@example.com` with password `placeholder`.

- **Redirect when logged out.** Run `visit("/dashboard")->assertPathIs("/login");`.
- **Log in.** Run:
  ```php
  $page = visit("/login")->type("email", "test@example.com")->type("password", "placeholder");
  $page->screenshot(fullPage: false, filename: "login-filled");
  $page->press("Log in")->assertPathIs("/dashboard")->assertNoJavaScriptErrors();
  ```
  The dashboard renders with `Dashboard` in the breadcrumb.
- **Wrong password.** Run `visit("/login")->type("email", "test@example.com")->type("password", "wrong")->press("Log in")->assertPathIs("/login")->assertSee("These credentials do not match our records.");`.
- **Password toggle.** Run `visit("/login")->assertAttribute("#password", "type", "password")->click("[aria-label=\"Show password\"]")->assertAttribute("#password", "type", "text")->click("[aria-label=\"Hide password\"]")->assertAttribute("#password", "type", "password");`.
- **Remember me.** Before `press("Log in")`, run `$page->click("#remember")->assertAttribute("#remember", "aria-checked", "true");`.
- **Links.** Run `visit("/login")->assertSee("Remember me")->click("Forgot your password?")->assertPathIs("/forgot-password");`.
- **Reset the password.** Run:
  ```php
  \Illuminate\Support\Facades\Notification::fake();
  $user = \App\Models\User::query()->where("email", "test@example.com")->firstOrFail();
  $f = visit("/forgot-password")->type("email", "test@example.com")->click("button[type=submit]")->assertSee("We have emailed your password reset link.");
  $token = null;
  \Illuminate\Support\Facades\Notification::assertSentTo($user, \Illuminate\Auth\Notifications\ResetPassword::class, function ($n) use (&$token) { $token = $n->token; return true; });
  $f->navigate("/reset-password/" . $token . "?email=test%40example.com")->type("password", "Zx7!kQm9@pL2#vR")->type("password_confirmation", "Zx7!kQm9@pL2#vR");
  $f->click("button[type=submit]")->assertPathIs("/login")->assertSee("Your password has been reset.");
  ```
- **Two-factor challenge.** Run:
  ```php
  $google = app(\PragmaRX\Google2FA\Google2FA::class); $secret = $google->generateSecretKey();
  \App\Models\User::query()->where("email", "test@example.com")->firstOrFail()->forceFill(["two_factor_secret" => encrypt($secret), "two_factor_recovery_codes" => encrypt(json_encode(["aaaaaaaaaa-bbbbbbbbbb"])), "two_factor_confirmed_at" => now()])->save();
  $p = visit("/login")->type("email", "test@example.com")->type("password", "placeholder")->press("Log in")->assertPathIs("/two-factor-challenge");
  $p->type("#otp", $google->getCurrentOtp($secret))->press("Continue")->assertPathIs("/dashboard");
  ```
  For the recovery code, replace the last line with `$p->click("login using a recovery code")->type("recovery_code", "aaaaaaaaaa-bbbbbbbbbb")->press("Continue")->assertPathIs("/dashboard");`.
- **Log out.** After logging in, run `$page->click("[data-test=sidebar-menu-button]")->click("[data-test=logout-button]")->assertPathIs("/");`, then `visit("/dashboard")->assertPathIs("/login");`.

## Gotchas

- `actingAs` (role `user` or `superadmin`) skips the login form. Use role `guest` when the login itself is under test.
- At 390 px the sidebar is off-canvas, so `sidebar-menu-button` is hidden until the sidebar opens. Drive logout at desktop width, or open the sidebar first with its trigger.
- The test cache is an in-memory array, so login throttling resets on every drive. Within one drive, keep to five attempts a minute.
- After a login, a later `visit("/login")` in the same snippet redirects to `/dashboard`. Log out through the user menu first.
- `/dashboard` also requires a verified email. The seeded users are verified.
- Verified in the browser on 2026-12-15: every recipe above except passkey sign-in, plus the redirect back to `/settings/profile` after logging in from there and the 429 page on the sixth attempt.
