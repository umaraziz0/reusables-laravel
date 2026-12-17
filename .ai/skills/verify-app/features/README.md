# Verification map

This directory is the maintained source for verifying user-facing behavior of this web app. Read this index before driving, then use the matching feature file as the recipe.

## Baseline preconditions

- `scripts/launch.sh` ran in this checkout and `scripts/doctor.sh` exits 0.
- No other Pest process is running. All drives share the testing database (`DB_DATABASE` in `phpunit.xml`).
- Every drive starts from an empty, freshly migrated database. The `drive.sh` prelude seeds the roles and two verified demo users, both with password `placeholder`:
  - `superadmin@example.com`, with the superadmin role;
  - `test@example.com`, a plain user.
- The Herd site (`herd sites` lists it) is the user's own instance. Never drive it.

## Driving conventions

- One journey per snippet file, one `drive.sh` call per journey, one run ID per verification run.
- Prefer `data-test` attributes, `id`/`name` attributes and visible text over DOM position. Match by text, not by `querySelectorAll` index.
- Treat each command and string in a recipe as literal.
- Name screenshots `<drive-name>-<step>` (no `/`).
- Mutations roll back when the drive ends. Prove a stored value with a `dump()` of the model in the same snippet.

## Proof and skip reporting

- Capture the user action and the resulting state: a screenshot before and after, plus a `dump()` of the DOM or model state you assert on.
- For UI changes, capture desktop (1440×900) and mobile (390×844).
- Record the feature file and the entry point with each artifact.
- Report an unreachable path with the attempted command and the unmet precondition. Do not report a skipped entry point as verified through a different path.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph on the user-visible behavior, then exactly four H2 sections in this order:

1. `Sub-features`
2. `How to get to it (user POV)`
3. `Driving it with drive.sh`
4. `Gotchas`

Keep implementation details out of the map.

## Features

- [Sign in and out](./sign-in.md): log in, a failed login, login throttling, the password toggle, remember me, password reset, the two-factor challenge, log out.
- [Registration](./registration.md): create an account, validation errors, the email-verification notice and link.
- [App navigation](./app-navigation.md): the app sidebar links, the user menu, collapsing to icons, the mobile drawer.
- [Profile settings](./profile-settings.md): update name and email, validation, delete account.
- [Security settings](./security.md): the password-confirmation gate, change password, two-factor authentication, passkeys.
- [Appearance](./appearance.md): light, dark and system theme from settings and from the components header.
- [Error pages](./error-pages.md): the 4xx and 5xx error page, its copy per status, `Go home`, and the debug-screen exception.
- [Component previews](./component-previews.md): the superadmin `/components` pages, sidebar navigation, charts, data fetching and mutation, the number-input booking form, the captcha field, mobile header, the production 404.
