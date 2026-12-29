# Security settings

A signed-in user manages sign-in security under Settings → Security: they change their password, turn two-factor authentication on or off, and add or remove passkeys. The page sits behind a password confirmation, so a user who has not confirmed recently is sent to `/user/confirm-password` first.

## Sub-features

- `security-gate`: `/settings/security` redirects to `/user/confirm-password` until the password is confirmed. That page asks for the password, and offers `Confirm with passkey` when the browser supports WebAuthn.
- `password-update`: `Current password`, `New password` and `Confirm password`, then `Save password`. Success shows a `Password updated.` toast.
- `two-factor`: `Enable 2FA` opens a setup dialog with a QR code and a manual setup key. `Continue` moves to `Verify authentication code`, where a 6-digit code and `Confirm` turn it on. Once on, `Disable 2FA` turns it off and a `2FA Recovery Codes` card appears. Its `View Recovery Codes` button reveals the codes and a `Regenerate Codes` button, and changes to `Hide Recovery Codes`. Closing the setup dialog before confirming shows `Continue setup` instead of `Enable 2FA`, until the page is reloaded or revisited, or the password form is submitted. Then the unconfirmed setup is discarded and `Enable 2FA` returns.
- `passkeys`: `Add passkey` asks for a `Passkey name`, with `Register passkey` and `Cancel`. The list starts at `No passkeys yet`, and each saved passkey can be removed.

## How to get to it (user POV)

- Open `/settings/security`, or choose `Security` in the settings navigation.

## Driving it with drive.sh

Preconditions:

- Role `user` (`test@example.com`, password `placeholder`).
- Skip the gate with `$this->withSession(["auth.password_confirmed_at" => time()]);` as the snippet's first line.

- **Page renders.** Run:
  ```php
  $this->withSession(["auth.password_confirmed_at" => time()]);
  $s = visit("/settings/security")->resize(1440, 900)->assertSee("Update password")->assertSee("Two-factor authentication")->assertSee("Passkeys")->assertSee("Enable 2FA")->assertNoJavaScriptErrors();
  $s->screenshot(fullPage: true, filename: "security-page");
  ```
- **Change password.** On the same page, run:
  ```php
  $s->type("current_password", "placeholder")->type("password", "Zx7!kQm9@pL2#vR")->type("password_confirmation", "Zx7!kQm9@pL2#vR")->click("[data-test=update-password-button]");
  $s->wait(3);
  dump(\Illuminate\Support\Facades\Hash::check("Zx7!kQm9@pL2#vR", \App\Models\User::query()->where("email", "test@example.com")->value("password")));
  ```
  The dump prints `true`.
- **Enable 2FA.** On the same page, run:
  ```php
  $s->click("Enable 2FA")->click("[role=dialog] >> text=Continue")->assertSee("Verify authentication code");
  $u = \App\Models\User::query()->where("email", "test@example.com")->first();
  $s->type("#otp", app(\PragmaRX\Google2FA\Google2FA::class)->getCurrentOtp(decrypt($u->two_factor_secret)));
  $s->click("[role=dialog] >> text=Confirm")->wait(2)->assertSee("Disable 2FA")->assertSee("2FA Recovery Codes");
  dump(\App\Models\User::query()->where("email", "test@example.com")->value("two_factor_confirmed_at") !== null);
  ```
  The dump prints `true`.
- **Recovery codes.** With 2FA on, run `$s->click("View Recovery Codes")->assertSee("Regenerate Codes")->click("Regenerate Codes")->wait(2)->click("Hide Recovery Codes")->assertSee("View Recovery Codes");`. To prove which codes show, compare the page's text with `json_decode(decrypt($u->fresh()->two_factor_recovery_codes))`.
- **Disable 2FA.** Run `$s->click("Disable 2FA")->assertSee("Enable 2FA");`.
- **Passkey form.** Run `$s->click("Add passkey")->assertSee("Passkey name")->click("Cancel")->assertDontSee("Passkey name");`.
- **Gate.** Without the `withSession` line, run:
  ```php
  $s = visit("/settings/security")->assertPathIs("/user/confirm-password")->assertSee("Confirm password");
  $s->type("password", "placeholder")->click("[data-test=confirm-password-button]")->assertPathIs("/settings/security");
  ```
  The rest of the recipes then run on `$s` without `withSession`.

## Gotchas

- The new password must pass `Password::defaults()`, like registration. `Zx7!kQm9@pL2#vR` is the known-good password.
- Password updates are throttled to 6 a minute. The array cache resets on every drive.
- Passkeys need a WebAuthn authenticator, which headless Chromium lacks, even though it shows `Add passkey` and `Confirm with passkey`. Drive the form up to `Register passkey`, and report registering, removing and confirming with a passkey as unreachable. The feature tests cover only the page's passkey data, not those journeys.
- The OTP field is one real input with `id="otp"` behind six display-only slots. Type into `#otp`. The `code` field is hidden and holds the submitted value.
- The setup dialog's buttons share text with the page (`Continue`, `Confirm`). Scope clicks to `[role=dialog]`.
- Verified on 2026-12-15: every recipe above, the `Password updated.` toast, and `Continue setup` after closing the dialog with `[role=dialog] [aria-label=Close]` (gone after a revisit).
