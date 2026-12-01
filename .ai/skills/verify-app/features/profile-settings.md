# Profile settings

A signed-in user changes their name and email under Settings → Profile. Saving shows a `Profile updated.` toast. Changing the email clears its verified status and shows `Your email address is unverified.` The same page lets the user delete their account after confirming their password.

## Sub-features

- `profile-update`: save a new name, and the toast confirms it.
- `profile-email`: a new email is saved and marked unverified.
- `profile-invalid`: an empty name or a taken email shows inline errors.
- `profile-delete`: delete the account after password confirmation, then land on `/`.

## How to get to it (user POV)

- Open `/settings/profile`, or `/settings`, which redirects there. The settings navigation lists `Profile`, `Security` and `Appearance`.
- From the app, open the sidebar user menu and choose `Settings`.

## Driving it with drive.sh

Preconditions:

- Role `user` (`test@example.com`, verified).

- **Update name.** Run:
  ```php
  $page = visit("/settings/profile")->assertSee("Profile information");
  $page->screenshot(fullPage: false, filename: "profile-before");
  $page->type("name", "Renamed User")->press("Save")->assertSee("Profile updated.");
  $page->screenshot(fullPage: false, filename: "profile-after");
  dump(\App\Models\User::query()->where("email", "test@example.com")->value("name"));
  ```
  The dump prints `Renamed User`.
- **Change email.** Type `new@example.com` into `email` and press `Save`. Then dump `email_verified_at` for `new@example.com`. It is `null`.
- **Delete account.** Run:
  ```php
  $page = visit("/settings/profile")->click("[data-test=delete-user-button]")->assertSee("Are you sure you want to delete your account?");
  $page->type("password", "password")->click("[data-test=confirm-delete-user-button]");
  $page->wait(2);
  dump(\App\Models\User::query()->where("email", "test@example.com")->exists());
  ```
  The dump prints `false`.
- **Taken email.** Type `superadmin@example.com` into `email` and press `Save`. An email error appears and the stored email is unchanged.

## Gotchas

- `type()` replaces the field's value, so you don't need to clear it first.
- The success toast (vue-sonner) disappears after a few seconds. Assert it right after `press`, and take its screenshot at the same point.
- The delete trigger and the dialog's confirm button both read `Delete account`. Click the `data-test` hooks, not the text.
- Deleting requires a verified email, so run it in its own drive, never after an email change.
- Emails must be lowercase; an uppercase email fails validation.
- Form submission is a known harness gap (see SKILL.md). Reconfirmed on 2026-12-01: `Save` stored `Renamed User` with the button still disabled and no toast, and delete removed the row while the browser stayed on `/settings/profile`. On 2026-11-19 `Save` stored `Renamed User` in the database, but the button stayed disabled and `Profile updated.` never appeared. Dump the row to prove the change, and report the toast as blocked. `tests/Feature/Settings/ProfileUpdateTest.php` covers the update itself but not the flash toast.
