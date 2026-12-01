# Security settings

A signed-in user manages sign-in security under Settings → Security: they change their password, turn two-factor authentication on or off, and add or remove passkeys. The page sits behind a password confirmation, so a user who has not confirmed recently is sent to `/user/confirm-password` first.

## Sub-features

- `security-gate`: `/settings/security` redirects to `/user/confirm-password` until the password is confirmed. That page offers `Confirm with passkey` or a password.
- `password-update`: `Current password`, `New password` and `Confirm password`, then `Save password`. Success shows a `Password updated.` toast.
- `two-factor`: `Enable 2FA` opens a setup modal with a QR code and recovery codes. Once on, a destructive button turns it off.
- `passkeys`: `Add passkey` asks for a passkey name and registers one. The list starts at `No passkeys yet`.

## How to get to it (user POV)

- Open `/settings/security`, or choose `Security` in the settings navigation.

## Driving it with drive.sh

Preconditions:

- Role `user` (`test@example.com`, password `password`).
- Skip the gate with `$this->withSession(["auth.password_confirmed_at" => time()]);` as the snippet's first line. Confirming through the form hits the form-submission gap.

- **Page renders.** Run:
  ```php
  $this->withSession(["auth.password_confirmed_at" => time()]);
  $s = visit("/settings/security")->resize(1440, 900)->assertSee("Update password")->assertSee("Two-factor authentication")->assertSee("Passkeys")->assertSee("Enable 2FA")->assertNoJavaScriptErrors();
  $s->screenshot(fullPage: true, filename: "security-page");
  ```
- **Change password.** On the same page, run:
  ```php
  $s->type("current_password", "password")->type("password", "Zx7!kQm9@pL2#vR")->type("password_confirmation", "Zx7!kQm9@pL2#vR")->click("[data-test=update-password-button]");
  $s->wait(3);
  dump(\Illuminate\Support\Facades\Hash::check("Zx7!kQm9@pL2#vR", \App\Models\User::query()->where("email", "test@example.com")->value("password")));
  ```
  The dump prints `true`.
- **Gate.** Without the `withSession` line, `visit("/settings/security")` lands on `/user/confirm-password` with `Confirm password`.

## Gotchas

- The new password must pass `Password::defaults()`, like registration. `Zx7!kQm9@pL2#vR` is the known-good password.
- Password updates are throttled to 6 a minute. The array cache resets on every drive.
- Passkeys need a WebAuthn authenticator, which headless Chromium lacks. Prove passkeys with feature tests and report the browser journey as unreachable.
- Enabling 2FA is a form submission behind the gap. Prove it with feature tests.
- Verified on 2026-12-01: the gate, the page, and the stored password change. `Password updated.` never appeared, because of the form-submission gap.
