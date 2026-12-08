# Profile settings

A signed-in user changes their name and email under Settings → Profile. Saving shows a `Profile updated.` toast. Changing the email clears its verified status and shows `Your email address is unverified.` The same page lets the user delete their account after confirming their password.

## Sub-features

- `profile-update`: save a new name, and the toast confirms it.
- `profile-email`: a new email is saved and marked unverified.
- `profile-invalid`: a taken email shows an inline error. An empty name or email never reaches the server, because both fields are `required` and the browser blocks the submit.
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
- **Taken email.** Type `superadmin@example.com` into `email` and press `Save`. `The email has already been taken.` appears and the stored email is unchanged.
- **Empty name.** Type `""` into `name`, press `Save`, then dump `document.querySelector("#name").validity.valueMissing`. It is `true`, and the stored name is unchanged.

## Gotchas

- `type()` replaces the field's value, so you don't need to clear it first.
- The success toast (ui-sdk Toast) disappears after a few seconds. Assert it right after `press`, and take its screenshot at the same point.
- The section heading, the delete trigger and the dialog's confirm button all read `Delete account`. Click the `data-test` hooks, not the text.
- Deleting requires a verified email, so never run it after an email change in the same drive. After a name change it works. The same goes for Security and Appearance: after an email change they redirect to `/email/verify`.
- Emails must be lowercase; an uppercase email fails validation.
- Verified in the browser on 2026-12-08: `/settings` redirects to the profile, `Save` shows `Profile updated.` and stores the name, a taken email is rejected, an empty name is blocked by the browser, a new email is stored unverified, and delete removes the row and lands on `/`.
