---
'reusables-laravel': minor
---

New components and examples, and release notes now come from Changesets instead of release-please.

- **Date pickers:** `DatePickerField` and `DateRangePickerField`, with DD/MM/YYYY input masking and styled calendar parts.
- **CaptchaField:** Cloudflare Turnstile, with retries for failed loads and token refresh after server errors.
- **Tabs** and **Scorecard** components, with showcase pages. Scorecard supports a trend, a description and a loading state.
- **Data Mutation example:** an Inertia form with Precognition validation that creates a user and returns a `UserResource`.
- **CheckboxField** gets a `label` slot for rich content such as links.
- Health and Horizon alerts go to `DEV_EMAIL`. Failed job notifications are replaced by Nightwatch alerts.
- Fixes: the Data Mutation form clears after a successful save, addon icons in input group, menu, select and nav are sized correctly, and tab lists scroll instead of clipping.
