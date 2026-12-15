# Registration

A visitor creates an account with name, email and a strong password. The new account is unverified, so after registering they are sent to `/dashboard`, which forwards them to the email-verification notice, and a verification email is sent.

## Sub-features

- `register-ok`: a valid form creates the user and shows the verification notice.
- `register-invalid`: a weak password, mismatched confirmation or taken email shows inline errors. The mismatch error appears under `Password`.
- `verify-notice`: `/email/verify` offers to resend the verification email, and a `Log out` link.
- `verify-link`: opening the emailed link verifies the account and lands on `/dashboard`.

## How to get to it (user POV)

- Open `/register` directly, or choose `Register` on the home page or `Sign up` on the login page.

## Driving it with drive.sh

Preconditions:

- Role `guest`. `test@example.com` already exists (seeded), so you can use it for the taken-email case.

- **Register.** Run:
  ```php
  \Illuminate\Support\Facades\Notification::fake();
  $page = visit("/register")->type("name", "Ada Lovelace")->type("email", "ada@example.com")->type("password", "Zx7!kQm9@pL2#vR")->type("password_confirmation", "Zx7!kQm9@pL2#vR");
  $page->press("Create account")->assertPathIs("/email/verify");
  $user = \App\Models\User::query()->where("email", "ada@example.com")->firstOrFail();
  dump(["verified" => $user->email_verified_at]);
  \Illuminate\Support\Facades\Notification::assertSentTo($user, \Illuminate\Auth\Notifications\VerifyEmail::class);
  ```
  The dump shows `verified => null`, and the verification notification was sent.
- **Weak password.** Register with `password` and `password` as the confirmation. The page stays on `/register` and shows the password error.
- **Mismatched confirmation.** Register with a valid password and a different confirmation. The page shows `The password field confirmation does not match.`
- **Taken email.** Register with `test@example.com`. The page stays on `/register` with an email error.
- **Resend the verification email.** After the register step, on the same page, run `$page->press("Resend verification email")->assertSee("A new verification link has been sent");`. With `Notification::fake()` still active, `Notification::assertSentToTimes($user, \Illuminate\Auth\Notifications\VerifyEmail::class, 2)` passes.
- **Open the verification link.** After the register step, on the same page, run:
  ```php
  $page->navigate(\Illuminate\Support\Facades\URL::temporarySignedRoute("verification.verify", now()->addHour(), ["id" => $user->getKey(), "hash" => sha1($user->getEmailForVerification())]))->assertPathIs("/dashboard");
  dump($user->fresh()->email_verified_at !== null);
  ```
  The dump prints `true`.
- **Links.** Run `visit("/")->click("Register")->assertPathIs("/register")->click("Log in")->assertPathIs("/login")->click("Sign up")->assertPathIs("/register");`.

## Gotchas

- Passwords must pass `Password::defaults()`: at least 8 characters, mixed case, a number, a symbol, and not compromised. `Zx7!kQm9@pL2#vR` is the suite's known-good password.
- The compromised check calls the Have I Been Pwned API. If the API can't be reached, the check passes, so drives work offline, but a compromised password is then accepted.
- The page shows no live password hints. Password rules surface only as the server error after `press`.
- Verified on 2026-12-15: every recipe above, and a registration with the Have I Been Pwned API unreachable.
